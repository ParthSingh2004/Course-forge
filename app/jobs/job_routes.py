"""
app/jobs/job_routes.py

REST endpoints for querying async job status and retrieving results.

Endpoints:
    GET  /api/jobs/{job_id}           — full job metadata (status, progress, error, …)
    GET  /api/jobs/{job_id}/result    — 200+payload when completed, 202 while running, 422 if failed
    GET  /api/jobs/{job_id}/download  — 200+ZIP stream when completed (for export jobs)
    GET  /api/jobs?limit=20           — list recent jobs for the authenticated user
"""
from __future__ import annotations

import json
import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import select, desc

from app.db.database import async_session
from app.db.models import Job
from app.media.storage import get_storage

logger = logging.getLogger(__name__)

job_router = APIRouter(prefix="/jobs", tags=["jobs"])


def _job_to_dict(job: Job) -> dict:
    return {
        "id": job.id,
        "job_type": job.job_type,
        "status": job.status,
        "progress": int(job.progress or 0),
        "result_ref": job.result_ref,
        "error": job.error,
        "created_at": job.created_at.isoformat() if job.created_at else None,
        "updated_at": job.updated_at.isoformat() if job.updated_at else None,
    }


@job_router.get("/{job_id}")
async def get_job(job_id: str):
    """Return the full metadata for a single job."""
    async with async_session() as session:
        result = await session.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id!r} not found.")
    return _job_to_dict(job)


@job_router.get("/{job_id}/result")
async def get_job_result(job_id: str):
    """
    Return the JSON result payload when the job is completed.
    Returns HTTP 202 while the job is still pending/running.
    Returns HTTP 422 if the job has failed (includes error detail).
    """
    async with async_session() as session:
        result = await session.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id!r} not found.")

    if job.status in ("pending", "running"):
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=202,
            content={"status": job.status, "progress": int(job.progress or 0), "job_id": job_id},
        )

    if job.status == "failed":
        raise HTTPException(status_code=422, detail=job.error or "Job failed with no error message.")

    # completed — retrieve JSON payload from storage
    if not job.result_ref:
        raise HTTPException(status_code=500, detail="Job completed but result_ref is missing.")

    try:
        storage = get_storage()
        raw = await storage.get_bytes(job.result_ref)
        return json.loads(raw.decode("utf-8"))
    except Exception as exc:
        logger.exception("Failed to retrieve result for job %s", job_id)
        raise HTTPException(status_code=500, detail=f"Result retrieval failed: {exc}")


@job_router.get("/{job_id}/download")
async def download_job_result(job_id: str):
    """
    Stream the ZIP result for a completed export job.
    Returns HTTP 202 while still running, 422 on failure.
    """
    async with async_session() as session:
        result = await session.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {job_id!r} not found.")

    if job.status in ("pending", "running"):
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=202,
            content={"status": job.status, "progress": int(job.progress or 0), "job_id": job_id},
        )

    if job.status == "failed":
        raise HTTPException(status_code=422, detail=job.error or "Export job failed.")

    if not job.result_ref:
        raise HTTPException(status_code=500, detail="Job completed but result_ref is missing.")

    try:
        storage = get_storage()
        zip_bytes = await storage.get_bytes(job.result_ref)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Download retrieval failed: {exc}")

    import io
    # Infer filename from result_ref or job_type
    filename_map = {
        "export_scorm": "course_scorm.zip",
        "export_scorm_2004": "course_scorm_2004.zip",
    }
    filename = filename_map.get(job.job_type, "export.zip")

    return StreamingResponse(
        io.BytesIO(zip_bytes),
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@job_router.get("")
async def list_jobs(limit: int = Query(default=20, le=100)):
    """Return the most recent *limit* jobs (newest first)."""
    async with async_session() as session:
        result = await session.execute(
            select(Job).order_by(desc(Job.created_at)).limit(limit)
        )
        jobs = result.scalars().all()
    return [_job_to_dict(j) for j in jobs]
