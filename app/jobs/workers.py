"""
app/jobs/workers.py

Worker coroutines for each long-running job type.

Each function:
  1. Marks the Job row 'running' in the database.
  2. Reads the uploaded payload bytes from the tmp/ prefix in media storage.
  3. Calls the existing parsing/export/generation logic (UNCHANGED).
  4. Serialises the result as JSON and stores it back in media storage under
     result/{job_id}.json (for file results) or result/{job_id}.zip (for ZIPs).
  5. Sets job.result_ref to the storage key and marks the job 'completed'.
  6. On any exception: marks the job 'failed' and records the error message.

The tmp/ payload key is always cleaned up after processing regardless of outcome.
"""
from __future__ import annotations

import asyncio
import io
import json
import logging
import uuid
import zipfile
import base64
from typing import Any, Dict

from sqlalchemy import select

from app.db.database import async_session
from app.db.models import Job
from app.media.storage import put_media, get_media, get_storage
from app.processors.pdf_parser import extract_pdf_slides
from app.processors.pptx_parser import extract_slides
from app.processors.scorm_parser import parse_scorm_package
from app.processors.scorm_builder import (
    build_course_definition,
    generate_manifest,
    generate_manifest_scorm2004,
    generate_runtime_html,
    _get_runtime_js,
)

logger = logging.getLogger(__name__)

TMP_PREFIX = "tmp/"
RESULT_PREFIX = "result/"


# ---------------------------------------------------------------------------
# DB helpers
# ---------------------------------------------------------------------------

async def _set_status(job_id: str, status: str, result_ref: str | None = None, error: str | None = None, progress: str = "0") -> None:
    async with async_session() as session:
        result = await session.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one_or_none()
        if job:
            job.status = status
            if result_ref is not None:
                job.result_ref = result_ref
            if error is not None:
                job.error = error
            job.progress = progress
            await session.commit()


async def _read_tmp(job_id: str) -> bytes:
    """Read raw uploaded bytes from tmp/{job_id} in the media store."""
    storage = get_storage()
    return await storage.get_bytes(f"{TMP_PREFIX}{job_id}")


async def _store_result_json(job_id: str, data: Any) -> str:
    """Store JSON result in the media backend. Returns the storage key."""
    result_bytes = json.dumps(data, ensure_ascii=False).encode("utf-8")
    key = f"{RESULT_PREFIX}{job_id}.json"
    storage = get_storage()
    await storage.put_raw(key, result_bytes, "application/json")
    return key


async def _store_result_zip(job_id: str, zip_bytes: bytes, suffix: str = "") -> str:
    """Store ZIP result in the media backend. Returns the storage key."""
    key = f"{RESULT_PREFIX}{job_id}{suffix}.zip"
    storage = get_storage()
    await storage.put_raw(key, zip_bytes, "application/zip")
    return key


async def _cleanup_tmp(job_id: str) -> None:
    try:
        storage = get_storage()
        await storage.delete_key(f"{TMP_PREFIX}{job_id}")
    except Exception:
        pass  # Best-effort cleanup


# ---------------------------------------------------------------------------
# Upload workers
# ---------------------------------------------------------------------------

async def run_upload_pdf(job_id: str, payload: Dict[str, Any]) -> None:
    await _set_status(job_id, "running", progress="10")
    try:
        raw = await _read_tmp(job_id)
        await _set_status(job_id, "running", progress="30")

        slides = await asyncio.to_thread(extract_pdf_slides, raw)

        await _set_status(job_id, "running", progress="80")
        result_key = await _store_result_json(job_id, {"status": "success", "blocks": slides})
        await _set_status(job_id, "completed", result_ref=result_key, progress="100")

    except Exception as exc:
        logger.exception("[worker] run_upload_pdf failed for job %s", job_id)
        await _set_status(job_id, "failed", error=str(exc))
    finally:
        await _cleanup_tmp(job_id)


async def run_upload_pptx(job_id: str, payload: Dict[str, Any]) -> None:
    await _set_status(job_id, "running", progress="10")
    try:
        raw = await _read_tmp(job_id)
        await _set_status(job_id, "running", progress="20")

        slides = await asyncio.to_thread(extract_slides, raw)

        # Re-wire any data-URI audio entries to the media backend
        from app.media.storage import put_media as _put_media
        await _set_status(job_id, "running", progress="60")
        for slide in slides:
            bg_audio = slide.get("bgAudio")
            if bg_audio and bg_audio.get("url", "").startswith("data:"):
                try:
                    header, b64_data = bg_audio["url"].split(",", 1)
                    mime_type = header.split(";")[0].split(":")[1]
                    audio_bytes = base64.b64decode(b64_data)
                    media_id = bg_audio.get("mediaId") or uuid.uuid4().hex
                    bg_audio["mediaId"] = media_id
                    ext = mime_type.split("/")[-1] if "/" in mime_type else "mp3"
                    preview_url = await _put_media(media_id, f"audio_{media_id}.{ext}", audio_bytes, mime_type)
                    bg_audio["url"] = preview_url
                except Exception as e:
                    logger.warning("PPTX bgAudio wire failed: %s", e)

            for element in slide.get("elements", []) + slide.get("items", []):
                audio_url = element.get("audioUrl") or element.get("src")
                if element.get("type") == "audio" and audio_url and audio_url.startswith("data:"):
                    try:
                        header, b64_data = audio_url.split(",", 1)
                        mime_type = header.split(";")[0].split(":")[1]
                        audio_bytes = base64.b64decode(b64_data)
                        media_id = element.get("mediaId") or uuid.uuid4().hex
                        element["mediaId"] = media_id
                        ext = mime_type.split("/")[-1] if "/" in mime_type else "mp3"
                        preview_url = await _put_media(media_id, f"audio_{media_id}.{ext}", audio_bytes, mime_type)
                        if "audioUrl" in element:
                            element["audioUrl"] = preview_url
                        if "src" in element:
                            element["src"] = preview_url
                    except Exception as e:
                        logger.warning("PPTX element audio wire failed: %s", e)

        await _set_status(job_id, "running", progress="90")
        result_key = await _store_result_json(job_id, {"status": "success", "blocks": slides})
        await _set_status(job_id, "completed", result_ref=result_key, progress="100")

    except Exception as exc:
        logger.exception("[worker] run_upload_pptx failed for job %s", job_id)
        await _set_status(job_id, "failed", error=str(exc))
    finally:
        await _cleanup_tmp(job_id)


async def run_upload_scorm(job_id: str, payload: Dict[str, Any]) -> None:
    await _set_status(job_id, "running", progress="10")
    try:
        raw = await _read_tmp(job_id)
        await _set_status(job_id, "running", progress="25")

        request_media_store: Dict[str, Any] = {}
        result = await asyncio.to_thread(parse_scorm_package, raw, request_media_store)

        await _set_status(job_id, "running", progress="85")
        result_key = await _store_result_json(job_id, result)
        await _set_status(job_id, "completed", result_ref=result_key, progress="100")

    except Exception as exc:
        logger.exception("[worker] run_upload_scorm failed for job %s", job_id)
        await _set_status(job_id, "failed", error=str(exc))
    finally:
        await _cleanup_tmp(job_id)


# ---------------------------------------------------------------------------
# Export workers
# ---------------------------------------------------------------------------

async def _build_scorm_zip(course_data: Dict[str, Any], scorm_version: str) -> bytes:
    """Shared ZIP builder for both SCORM 1.2 and SCORM 2004. Runs in-process."""
    from app.api.routes import _extract_media_from_course

    title = course_data.get("title", "Course")
    blocks = course_data.get("blocks", [])
    theme = course_data.get("theme")
    policy = course_data.get("policy", {})

    course_def = build_course_definition(title, blocks, theme=theme, policy={
        "passingScore": policy.get("passingScore", 70),
        "maxAttempts": policy.get("maxAttempts", 0),
        "lockOnPass": policy.get("lockOnPass", False),
        "lockOnExhaust": policy.get("lockOnExhaust", False),
    })

    media_files: Dict[str, bytes] = {}
    await _extract_media_from_course(course_def, media_files)

    runtime_js_name = "runtime.js"
    course_data_js_name = "course-data.js"

    if scorm_version == "1.2":
        manifest = generate_manifest(
            title,
            media_files=list(media_files.keys()) + [runtime_js_name, course_data_js_name],
            mastery_score=policy.get("passingScore", 70),
        )
    else:
        manifest = generate_manifest_scorm2004(
            title,
            media_files=list(media_files.keys()) + [runtime_js_name, course_data_js_name],
        )

    html = generate_runtime_html(title, course_def, inline_assets=False,
                                  runtime_js_path=runtime_js_name,
                                  course_data_js_path=course_data_js_name)
    runtime_js = _get_runtime_js()
    course_data_js_content = f"window.__CF_COURSE_DATA = {json.dumps(course_def, separators=(',', ':'))};"

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("index.html", html)
        z.writestr("imsmanifest.xml", manifest)
        z.writestr(runtime_js_name, runtime_js)
        z.writestr(course_data_js_name, course_data_js_content)
        for fname, fbytes in media_files.items():
            z.writestr(fname, fbytes)

    buf.seek(0)
    return buf.read()


async def run_export_scorm(job_id: str, payload: Dict[str, Any]) -> None:
    await _set_status(job_id, "running", progress="10")
    try:
        raw = await _read_tmp(job_id)
        course_data = json.loads(raw.decode("utf-8"))
        await _set_status(job_id, "running", progress="30")

        zip_bytes = await _build_scorm_zip(course_data, scorm_version="1.2")

        await _set_status(job_id, "running", progress="90")
        result_key = await _store_result_zip(job_id, zip_bytes, suffix="_scorm12")
        await _set_status(job_id, "completed", result_ref=result_key, progress="100")

    except Exception as exc:
        logger.exception("[worker] run_export_scorm failed for job %s", job_id)
        await _set_status(job_id, "failed", error=str(exc))
    finally:
        await _cleanup_tmp(job_id)


async def run_export_scorm_2004(job_id: str, payload: Dict[str, Any]) -> None:
    await _set_status(job_id, "running", progress="10")
    try:
        raw = await _read_tmp(job_id)
        course_data = json.loads(raw.decode("utf-8"))
        await _set_status(job_id, "running", progress="30")

        zip_bytes = await _build_scorm_zip(course_data, scorm_version="2004")

        await _set_status(job_id, "running", progress="90")
        result_key = await _store_result_zip(job_id, zip_bytes, suffix="_scorm2004")
        await _set_status(job_id, "completed", result_ref=result_key, progress="100")

    except Exception as exc:
        logger.exception("[worker] run_export_scorm_2004 failed for job %s", job_id)
        await _set_status(job_id, "failed", error=str(exc))
    finally:
        await _cleanup_tmp(job_id)


async def run_ai_generate_course(job_id: str, payload: Dict[str, Any]) -> None:
    await _set_status(job_id, "running", progress="5")
    try:
        raw = await _read_tmp(job_id)
        params = json.loads(raw.decode("utf-8"))
        prompt = params.get("prompt", "")
        num_slides = params.get("num_slides", 5)
        image_type = params.get("image_type", "none")

        await _set_status(job_id, "running", progress="15")

        # Import the heavy AI generation logic from routes
        # We call the same generation logic that currently runs inline in routes.py
        from app.api.routes import _run_ai_generate_course_logic
        result = await _run_ai_generate_course_logic(prompt, num_slides, image_type)

        await _set_status(job_id, "running", progress="90")
        result_key = await _store_result_json(job_id, result)
        await _set_status(job_id, "completed", result_ref=result_key, progress="100")

    except Exception as exc:
        logger.exception("[worker] run_ai_generate_course failed for job %s", job_id)
        await _set_status(job_id, "failed", error=str(exc))
    finally:
        await _cleanup_tmp(job_id)
