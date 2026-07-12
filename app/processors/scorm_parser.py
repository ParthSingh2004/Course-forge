"""
SCORM Package Importer — Parses SCORM 1.2 / 2004 ZIP packages into
authoring blocks that the CourseForge editor understands.

Two tiers of fidelity:
  • Lossless  — CourseForge's own exports (detects ``__CF_COURSE_DATA``)
  • Best-effort — Third-party packages (HTML parsing → basic blocks)
"""

import io
import json
import os
import re
import uuid
import zipfile
import base64
import asyncio
import tempfile
from typing import Any, Dict, List, Optional, Tuple
from lxml import etree
from app.media.storage import get_storage


# ---------------------------------------------------------------------------
# HELPERS
# ---------------------------------------------------------------------------

def _make_id(prefix: str = "imp") -> str:
    return f"{prefix}_{uuid.uuid4().hex[:8]}"


_NS = {
    "imscp": "http://www.imsproject.org/xsd/imscp_rootv1p1p2",
    "adlcp12": "http://www.adlnet.org/xsd/adlcp_rootv1p2",
    "imscp3": "http://www.imsglobal.org/xsd/imscp_v1p1",
    "adlcp3": "http://www.adlnet.org/xsd/adlcp_v1p3",
}


def _text(el: Any, default: str = "") -> str:
    """Return stripped text content of an lxml element, or *default*."""
    if el is None:
        return default
    return (el.text or "").strip() or default


def _mime_from_ext(filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    return {
        "mp3": "audio/mpeg",  "m4a": "audio/mp4",  "ogg": "audio/ogg",
        "wav": "audio/wav",   "webm": "audio/webm",
        "mp4": "video/mp4",
        "png": "image/png",   "jpg": "image/jpeg",  "jpeg": "image/jpeg",
        "gif": "image/gif",   "webp": "image/webp",  "svg": "image/svg+xml",
    }.get(ext, "application/octet-stream")


# ---------------------------------------------------------------------------
# MANIFEST PARSING
# ---------------------------------------------------------------------------

def _parse_manifest(xml_bytes: bytes) -> Dict[str, Any]:
    """
    Parse ``imsmanifest.xml`` and return a dict with:
      title, scorm_version ('1.2' | '2004' | 'unknown'),
      sco_hrefs (list of entry-point file paths),
      resource_files (dict: identifier -> list of file paths).
    """
    root = etree.fromstring(xml_bytes)
    tag = root.tag

    # Try to figure out the namespace automatically
    ns_cp = ""
    if "{" in tag:
        ns_cp = tag.split("}")[0] + "}"

    # --- SCORM version ---
    schema_version = ""
    # Try <metadata><schemaversion>
    for sv in root.iter():
        local = sv.tag.split("}")[-1] if "}" in sv.tag else sv.tag
        if local.lower() == "schemaversion":
            schema_version = (sv.text or "").strip()
            break
    if "2004" in schema_version:
        scorm_version = "2004"
    elif "1.2" in schema_version or "1.1" in schema_version:
        scorm_version = "1.2"
    else:
        # Fallback: check namespace
        scorm_version = "2004" if "imscp_v1p1" in (ns_cp or "") else "1.2"

    # --- Title ---
    title = "Imported Course"
    for org_el in root.iter():
        local = org_el.tag.split("}")[-1] if "}" in org_el.tag else org_el.tag
        if local == "organization":
            for title_el in org_el:
                tlocal = title_el.tag.split("}")[-1] if "}" in title_el.tag else title_el.tag
                if tlocal == "title":
                    title = (title_el.text or "").strip() or title
                    break
            break

    # --- Resources ---
    sco_hrefs: List[str] = []
    resource_files: Dict[str, List[str]] = {}

    for res_el in root.iter():
        local = res_el.tag.split("}")[-1] if "}" in res_el.tag else res_el.tag
        if local != "resource":
            continue
        rid = res_el.get("identifier", "")
        href = res_el.get("href", "")
        # Check scormType (SCORM 1.2: adlcp:scormtype, SCORM 2004: adlcp:scormType)
        scorm_type = ""
        for attr_name in res_el.attrib:
            if "scormtype" in attr_name.lower() or "scormType" in attr_name:
                scorm_type = res_el.get(attr_name, "").lower()
                break

        files = []
        for file_el in res_el:
            flocal = file_el.tag.split("}")[-1] if "}" in file_el.tag else file_el.tag
            if flocal == "file":
                fhref = file_el.get("href", "")
                if fhref:
                    files.append(fhref)

        resource_files[rid] = files

        if scorm_type == "sco" and href:
            sco_hrefs.append(href)
        elif href and not sco_hrefs:
            # fallback: first resource with href
            sco_hrefs.append(href)

    if not sco_hrefs:
        sco_hrefs = ["index.html"]

    return {
        "title": title,
        "scorm_version": scorm_version,
        "sco_hrefs": sco_hrefs,
        "resource_files": resource_files,
    }


# ---------------------------------------------------------------------------
# COURSEFORGE LOSSLESS IMPORT
# ---------------------------------------------------------------------------

_CF_MARKER = "window.__CF_COURSE_DATA"
_CF_MARKER_RE = re.compile(
    r"window\.__CF_COURSE_DATA\s*=\s*",
    re.DOTALL,
)


def _extract_cf_course_data(zf: zipfile.ZipFile, sco_hrefs: List[str]) -> Optional[Dict[str, Any]]:
    """
    Detect if this is a CourseForge package. If so, extract and return the
    embedded ``__CF_COURSE_DATA`` JSON object.
    """
    # First check for a standalone course-data.js file
    namelist = zf.namelist()
    for candidate in ("course-data.js", "course_data.js"):
        if candidate in namelist:
            try:
                content = zf.read(candidate).decode("utf-8", errors="replace")
                m = _CF_MARKER_RE.search(content)
                if m:
                    json_str = content[m.end():].rstrip().rstrip(";")
                    return json.loads(json_str)
            except Exception:
                pass

    # Fallback: look inside the SCO HTML for inlined course data
    for href in sco_hrefs:
        if href not in namelist:
            continue
        try:
            html_content = zf.read(href).decode("utf-8", errors="replace")
            if _CF_MARKER not in html_content:
                continue
            m = _CF_MARKER_RE.search(html_content)
            if not m:
                continue
            # Extract JSON — find the balanced braces
            start = m.end()
            json_str = _extract_json_object(html_content, start)
            if json_str:
                return json.loads(json_str)
        except Exception:
            continue

    return None


def _extract_json_object(text: str, start: int) -> Optional[str]:
    """Extract a JSON object starting at *start*, handling nested braces."""
    idx = start
    # Skip whitespace
    while idx < len(text) and text[idx] in " \t\r\n":
        idx += 1
    if idx >= len(text) or text[idx] != "{":
        return None

    depth = 0
    in_string = False
    escape = False
    begin = idx

    while idx < len(text):
        ch = text[idx]
        if escape:
            escape = False
            idx += 1
            continue
        if ch == "\\":
            escape = True
            idx += 1
            continue
        if ch == '"':
            in_string = not in_string
        elif not in_string:
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    return text[begin:idx + 1]
        idx += 1

    return None


def _heading_number_to_level(num: Any) -> str:
    """Convert runtime heading level number back to authoring 'h1'/'h2'/'h3' string."""
    try:
        n = int(num)
    except (TypeError, ValueError):
        return "h1"
    return f"h{max(1, min(6, n))}"


def _component_to_block(comp: Dict[str, Any]) -> Dict[str, Any]:
    """
    Reverse-map a runtime Component back to an authoring block.
    This is the inverse of ``_block_to_component_raw()`` in scorm_builder.py.
    """
    ctype = (comp.get("type") or "").lower().strip()
    cid = comp.get("id", _make_id("block"))

    # Preserve animation + blockFormat metadata
    base_meta = {}
    if comp.get("animation") and comp["animation"] != "none":
        base_meta["animation"] = comp["animation"]
    if comp.get("animationDelay"):
        base_meta["animationDelay"] = comp["animationDelay"]
    if comp.get("blockFormat"):
        base_meta["blockFormat"] = comp["blockFormat"]

    block: Dict[str, Any] = {"id": cid}
    block.update(base_meta)

    # ── Heading ──
    if ctype == "heading":
        block.update({
            "type": "heading",
            "content": comp.get("content", ""),
            "headingLevel": _heading_number_to_level(comp.get("level", 1)),
        })
        return block

    # ── Text ──
    if ctype == "text":
        block.update({
            "type": "text",
            "content": comp.get("content", ""),
        })
        return block

    # ── Image ──
    if ctype == "image":
        block.update({
            "type": "image",
            "content": comp.get("src", ""),
            "image": comp.get("src", ""),
            "alt": comp.get("alt", ""),
            "width": comp.get("width", "100%"),
            "caption": comp.get("caption", ""),
        })
        return block

    # ── Video ──
    if ctype == "video":
        block.update({
            "type": "video",
            "videoUrl": comp.get("src", ""),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── Interactive Video ──
    if ctype == "interactive-video":
        block.update({
            "type": "interactive-video",
            "videoUrl": comp.get("src", ""),
            "interactions": comp.get("interactions", []),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── Storyline Video ──
    if ctype == "storyline-video":
        block.update({
            "type": "storyline-video",
            "videoUrl": comp.get("src", ""),
            "overlays": comp.get("overlays", []),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── Image Hotspot ──
    if ctype == "image-hotspot":
        block.update({
            "type": "image-hotspot",
            "imageUrl": comp.get("src", ""),
            "hotspots": comp.get("hotspots", []),
        })
        return block

    # ── 360° Image Hotspot ──
    if ctype == "360-image-hotspot":
        block.update({
            "type": "360-image-hotspot",
            "imageUrl": comp.get("imageUrl") or comp.get("src", ""),
            "hotspots": comp.get("hotspots", []),
        })
        return block

    # ── Image Stack ──
    if ctype == "image-stack":
        slides = []
        for s in comp.get("slides", []):
            slide_data = {
                "id": s.get("id", _make_id("slide")),
                "type": s.get("type", "image"),
            }
            if s.get("type") == "image":
                slide_data["imageUrl"] = s.get("imageUrl", "")
                slide_data["caption"] = s.get("caption", "")
            elif s.get("type") == "quiz":
                slide_data["question"] = s.get("question", "")
                slide_data["options"] = s.get("options", [])
                slide_data["correctIndex"] = s.get("correctIndex", 0)
            slides.append(slide_data)
        block.update({
            "type": "image-stack",
            "slides": slides,
        })
        return block

    # ── Scenario ──
    if ctype == "scenario":
        block.update({
            "type": "scenario",
            "slides": comp.get("slides", []),
        })
        return block

    # ── Canvas ──
    if ctype == "canvas":
        block.update({
            "type": "canvas",
            "canvasBg": comp.get("canvasBg", "#ffffff"),
            "items": comp.get("items", []),
        })
        return block

    # ── Button ──
    if ctype == "button":
        block.update({
            "type": "button",
            "content": comp.get("label", "Button"),
            "targetSlideId": comp.get("targetSlideId", ""),
            "alignment": comp.get("alignment", "center"),
        })
        if comp.get("color"):
            block["color"] = comp["color"]
        return block

    # ── Quiz (MCQ) ──
    if ctype in ("quiz", "mcq"):
        block.update({
            "type": "quiz",
            "question": comp.get("question", ""),
            "options": comp.get("options", []),
            "correctAnswer": comp.get("correctAnswer", 0),
            "marks": comp.get("marks"),
            "questionImage": comp.get("questionImage"),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── Multi-Select ──
    if ctype == "multi_select":
        block.update({
            "type": "multi_select",
            "question": comp.get("question", ""),
            "options": comp.get("options", []),
            "correctAnswer": comp.get("correctAnswer", []),
            "marks": comp.get("marks"),
            "questionImage": comp.get("questionImage"),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── Matching ──
    if ctype == "matching":
        block.update({
            "type": "matching",
            "question": comp.get("question", ""),
            "pairs": comp.get("pairs", []),
            "marks": comp.get("marks"),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── True/False ──
    if ctype == "true_false":
        block.update({
            "type": "true_false",
            "question": comp.get("question", ""),
            "correctAnswer": comp.get("correctAnswer", True),
            "marks": comp.get("marks"),
            "questionImage": comp.get("questionImage"),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
            block["isMandatory"] = True
        return block

    # ── Fill Blanks ──
    if ctype == "fill_blanks":
        block.update({
            "type": "fill_blanks",
            "question": comp.get("question", ""),
            "answers": comp.get("answers", []),
            "answer": comp.get("answer", ""),
            "caseSensitive": comp.get("caseSensitive", False),
            "marks": comp.get("marks"),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
            block["isMandatory"] = True
        return block

    # ── Flashcard ──
    if ctype == "flashcard":
        block.update({
            "type": "flashcard",
            "front": comp.get("front", ""),
            "back": comp.get("back", ""),
            "color": comp.get("color", "#8b1a1a"),
            "isSolid": comp.get("isSolid", False),
            "imageUrl": comp.get("imageUrl"),
        })
        return block

    # ── Process ──
    if ctype == "process":
        block.update({
            "type": "process",
            "steps": comp.get("steps", []),
        })
        return block

    # ── Tabs ──
    if ctype == "tabs":
        tabs_data = []
        for tab in comp.get("tabs", []):
            tabs_data.append({
                "title": tab.get("title", ""),
                "content": tab.get("content", ""),
                "image": tab.get("image"),
            })
        block.update({
            "type": "tabs",
            "tabs": tabs_data,
        })
        return block

    # ── Accordion ──
    if ctype in ("accordion", "accordian"):
        topics_data = []
        for topic in comp.get("topics", []):
            items = []
            for item in topic.get("items", []):
                item_type = item.get("type", "text")
                if item_type == "text":
                    items.append({
                        "id": item.get("id", _make_id("item")),
                        "type": "text",
                        "value": item.get("value", item.get("content", "")),
                    })
                elif item_type == "image":
                    items.append({
                        "id": item.get("id", _make_id("item")),
                        "type": "image",
                        "src": item.get("src", ""),
                        "alt": item.get("alt", ""),
                        "caption": item.get("caption", ""),
                    })
            topics_data.append({
                "id": topic.get("id", _make_id("topic")),
                "title": topic.get("title", ""),
                "items": items,
            })
        block.update({
            "type": "accordion",
            "topics": topics_data,
        })
        return block

    # ── List ──
    if ctype == "list":
        block.update({
            "type": "list",
            "items": comp.get("items", []),
        })
        return block

    # ── Quote ──
    if ctype == "quote":
        block.update({
            "type": "quote",
            "content": comp.get("content", ""),
            "author": comp.get("author", ""),
            "layout": comp.get("layout", "below-left"),
            "bgImage": comp.get("bgImage"),
            "bgOverlay": comp.get("bgOverlay", 0.45),
        })
        return block

    # ── Statement ──
    if ctype == "statement":
        text_layers = []
        for layer in comp.get("textLayers", []):
            text_layers.append({
                "id": layer.get("id", _make_id("layer")),
                "content": layer.get("content", ""),
                "x": layer.get("x", 8),
                "y": layer.get("y", 8),
            })
        block.update({
            "type": "statement",
            "image": comp.get("image", ""),
            "imageHeight": comp.get("imageHeight", "380px"),
            "textLayers": text_layers,
        })
        return block

    # ── Audio ──
    if ctype == "audio":
        block.update({
            "type": "audio",
            "audioUrl": comp.get("src", ""),
            "label": comp.get("label", "Audio Track"),
            "mediaId": comp.get("mediaId", ""),
        })
        if comp.get("mandatory"):
            block["mandatory"] = True
        return block

    # ── Table ──
    if ctype == "table":
        block.update({
            "type": "table",
            "headers": comp.get("headers", []),
            "rows": comp.get("rows", []),
            "tableColor": comp.get("tableColor", "#ffffff"),
            "headerColor": comp.get("headerColor", ""),
        })
        return block

    # ── Columns ──
    if ctype == "columns":
        cols_data = []
        for col in comp.get("columns", []):
            sub_blocks = []
            for sub in col:
                stype = (sub.get("type") or "").lower()
                if stype == "text":
                    sub_blocks.append({
                        "type": "text",
                        "id": sub.get("id", _make_id("sub")),
                        "content": sub.get("content", ""),
                    })
                elif stype == "image":
                    sub_blocks.append({
                        "type": "image",
                        "id": sub.get("id", _make_id("sub")),
                        "content": sub.get("src", ""),
                        "image": sub.get("src", ""),
                        "alt": sub.get("alt", ""),
                        "caption": sub.get("caption", ""),
                    })
            cols_data.append(sub_blocks)
        block.update({
            "type": "columns",
            "columns": cols_data,
        })
        return block

    # ── Fallback: treat as text ──
    block.update({
        "type": "text",
        "content": comp.get("content", ""),
    })
    return block


def _course_def_to_authoring_blocks(
    course_def: Dict[str, Any],
    zf: zipfile.ZipFile,
    media_store: Dict[str, Dict[str, Any]],
) -> Tuple[List[Dict[str, Any]], List[str]]:
    """
    Convert a full CourseDefinition back to the editor's authoring format:
    a list of slide-level dicts, each with ``type``, ``title``, ``elements``.

    Returns (blocks, warnings).
    """
    warnings: List[str] = []
    authoring_slides: List[Dict[str, Any]] = []

    for slide in course_def.get("slides", []):
        layers = slide.get("layers", [])
        components = []
        for layer in layers:
            components.extend(layer.get("components", []))

        # Check if this slide is a canvas slide (single canvas component)
        is_canvas = (
            len(components) == 1
            and (components[0].get("type") or "").lower() == "canvas"
        )

        if is_canvas:
            canvas_comp = components[0]
            # Resolve media references in canvas items
            items = canvas_comp.get("items", [])
            _resolve_media_refs_in_list(items, zf, media_store, warnings, "src")

            authoring_slide = {
                "type": "canvas",
                "title": slide.get("title", "Canvas Slide"),
                "canvasBg": canvas_comp.get("canvasBg", "#ffffff"),
                "items": items,
                "background": slide.get("background", {"type": "color", "value": "#ffffff"}),
                "bgAudio": _resolve_bg_audio(slide.get("bgAudio"), zf, media_store, warnings),
                "locked": slide.get("locked", False),
                "elements": [],
            }
        else:
            # Regular slide — convert components to blocks
            elements = []
            for comp in components:
                block = _component_to_block(comp)
                # Resolve media references in the block
                _resolve_media_in_block(block, zf, media_store, warnings)
                elements.append(block)

            authoring_slide = {
                "type": "slide",
                "title": slide.get("title", "Untitled Slide"),
                "elements": elements,
                "background": slide.get("background", {"type": "color", "value": "#ffffff"}),
                "bgAudio": _resolve_bg_audio(slide.get("bgAudio"), zf, media_store, warnings),
                "locked": slide.get("locked", False),
            }

        authoring_slides.append(authoring_slide)

    return authoring_slides, warnings


def _resolve_bg_audio(
    bg_audio: Optional[Dict[str, Any]],
    zf: zipfile.ZipFile,
    media_store: Dict[str, Dict[str, Any]],
    warnings: List[str],
) -> Optional[Dict[str, Any]]:
    """Resolve background audio references back to playable URLs."""
    if not bg_audio or not isinstance(bg_audio, dict):
        return None

    src = bg_audio.get("src", "")
    if src and not src.startswith(("http://", "https://", "data:", "/api/")):
        # It's a relative path inside the ZIP — extract it
        media_id = _extract_media_file(src, zf, media_store)
        if media_id:
            return {
                "url": f"/api/media/{media_id}",
                "name": os.path.basename(src),
                "mediaId": media_id,
            }
        else:
            warnings.append(f"Could not extract background audio: {src}")
            return None

    return bg_audio


def _extract_media_file(
    path: str,
    zf: zipfile.ZipFile,
    media_store: Dict[str, Dict[str, Any]],
) -> Optional[str]:
    """
    Extract a file from the ZIP into the shared media storage backend.

    Also populates the local ``media_store`` dict for in-process use
    (e.g., during the same request's export).  Returns the new mediaId,
    or None if the file is not found in the ZIP.
    """
    namelist = zf.namelist()
    # Try exact path, then with/without leading slash
    candidates = [path, path.lstrip("/"), path.lstrip("./")]
    for candidate in candidates:
        if candidate in namelist:
            try:
                data = zf.read(candidate)
                media_id = uuid.uuid4().hex
                filename = os.path.basename(candidate)
                mime = _mime_from_ext(filename)
                entry = {"filename": filename, "bytes": data, "mime": mime}
                # Write to in-process dict for same-request use
                media_store[media_id] = entry
                # Also persist to shared backend (local disk or S3)
                try:
                    storage = get_storage()
                    try:
                        loop = asyncio.get_event_loop()
                    except RuntimeError:
                        loop = asyncio.new_event_loop()
                        asyncio.set_event_loop(loop)
                    
                    if loop.is_running():
                        # We're inside an async context; schedule the write
                        asyncio.ensure_future(
                            storage.put(media_id, filename, data, mime)
                        )
                    else:
                        loop.run_until_complete(
                            storage.put(media_id, filename, data, mime)
                        )
                except Exception:
                    pass  # in-process dict is still populated
                return media_id
            except Exception:
                pass
    return None


def _resolve_media_refs_in_list(
    items: List[Dict[str, Any]],
    zf: zipfile.ZipFile,
    media_store: Dict[str, Dict[str, Any]],
    warnings: List[str],
    src_key: str = "src",
):
    """Walk a list of items and resolve relative media paths."""
    for item in items:
        src = item.get(src_key, "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                item[src_key] = f"/api/media/{media_id}"


def _resolve_media_in_block(
    block: Dict[str, Any],
    zf: zipfile.ZipFile,
    media_store: Dict[str, Dict[str, Any]],
    warnings: List[str],
):
    """Resolve any relative media paths within a single authoring block."""
    btype = (block.get("type") or "").lower()

    # Image blocks
    if btype == "image":
        for key in ("content", "image"):
            src = block.get(key, "")
            if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                media_id = _extract_media_file(src, zf, media_store)
                if media_id:
                    url = f"/api/media/{media_id}"
                    block["content"] = url
                    block["image"] = url

    # Image hotspot
    if btype == "image-hotspot":
        src = block.get("imageUrl", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["imageUrl"] = f"/api/media/{media_id}"

    # 360 image hotspot
    if btype == "360-image-hotspot":
        src = block.get("imageUrl", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["imageUrl"] = f"/api/media/{media_id}"

    # Statement
    if btype == "statement":
        src = block.get("image", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["image"] = f"/api/media/{media_id}"

    # Quote background image
    if btype == "quote":
        src = block.get("bgImage", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["bgImage"] = f"/api/media/{media_id}"

    # Audio blocks
    if btype == "audio":
        src = block.get("audioUrl", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["audioUrl"] = f"/api/media/{media_id}"
                block["mediaId"] = media_id

    # Slide background image (within nested background dict)
    bg = block.get("background")
    if isinstance(bg, dict) and bg.get("type") == "image":
        src = bg.get("value", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                bg["value"] = f"/api/media/{media_id}"

    # Tabs images
    if btype == "tabs":
        for tab in block.get("tabs", []):
            src = tab.get("image", "")
            if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                media_id = _extract_media_file(src, zf, media_store)
                if media_id:
                    tab["image"] = f"/api/media/{media_id}"

    # Accordion items with images
    if btype in ("accordion", "accordian"):
        for topic in block.get("topics", []):
            for item in topic.get("items", []):
                if item.get("type") == "image":
                    src = item.get("src", "")
                    if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                        media_id = _extract_media_file(src, zf, media_store)
                        if media_id:
                            item["src"] = f"/api/media/{media_id}"

    # Columns sub-blocks
    if btype == "columns":
        for col in block.get("columns", []):
            for sub in col:
                if sub.get("type") == "image":
                    for key in ("content", "image", "src"):
                        src = sub.get(key, "")
                        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                            media_id = _extract_media_file(src, zf, media_store)
                            if media_id:
                                url = f"/api/media/{media_id}"
                                sub["content"] = url
                                sub["image"] = url
                                sub["src"] = url
                            break

    # Image-stack slides
    if btype == "image-stack":
        for s in block.get("slides", []):
            if s.get("type") == "image":
                src = s.get("imageUrl", "")
                if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                    media_id = _extract_media_file(src, zf, media_store)
                    if media_id:
                        s["imageUrl"] = f"/api/media/{media_id}"

    # Quiz / true_false / multi_select question images
    if btype in ("quiz", "true_false", "multi_select"):
        src = block.get("questionImage", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["questionImage"] = f"/api/media/{media_id}"

    # Flashcard image
    if btype == "flashcard":
        src = block.get("imageUrl", "")
        if src and not src.startswith(("http://", "https://", "data:", "/api/")):
            media_id = _extract_media_file(src, zf, media_store)
            if media_id:
                block["imageUrl"] = f"/api/media/{media_id}"

    # Scenario slide images
    if btype == "scenario":
        for s in block.get("slides", []):
            src = s.get("imageSrc", "")
            if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                media_id = _extract_media_file(src, zf, media_store)
                if media_id:
                    s["imageSrc"] = f"/api/media/{media_id}"


# ---------------------------------------------------------------------------
# THIRD-PARTY BEST-EFFORT IMPORT
# ---------------------------------------------------------------------------

def _import_third_party(
    zf: zipfile.ZipFile,
    sco_hrefs: List[str],
    manifest_title: str,
    media_store: Dict[str, Dict[str, Any]],
) -> Tuple[List[Dict[str, Any]], List[str]]:
    """
    Best-effort content extraction from a non-CourseForge SCORM package.
    Parses HTML to extract headings, text paragraphs, images, and lists.
    """
    warnings = [
        "This SCORM package was not created by CourseForge. "
        "Content has been extracted on a best-effort basis — "
        "interactive elements, quizzes, and custom styling may not be preserved."
    ]
    namelist = zf.namelist()
    slides: List[Dict[str, Any]] = []

    for href in sco_hrefs:
        if href not in namelist:
            continue
        try:
            html_bytes = zf.read(href)
            html_content = html_bytes.decode("utf-8", errors="replace")
            elements = _parse_html_to_blocks(html_content, zf, media_store, warnings)
            if elements:
                slides.append({
                    "type": "slide",
                    "title": manifest_title or "Imported Slide",
                    "elements": elements,
                    "background": {"type": "color", "value": "#ffffff"},
                })
        except Exception as e:
            warnings.append(f"Failed to parse {href}: {str(e)}")

    if not slides:
        slides.append({
            "type": "slide",
            "title": manifest_title or "Imported Course",
            "elements": [{
                "id": _make_id("block"),
                "type": "text",
                "content": "<p>This SCORM package could not be parsed. "
                           "It may use a format that CourseForge cannot import.</p>",
            }],
        })
        warnings.append("No parseable content found in this SCORM package.")

    return slides, warnings


def _parse_html_to_blocks(
    html_content: str,
    zf: zipfile.ZipFile,
    media_store: Dict[str, Dict[str, Any]],
    warnings: List[str],
) -> List[Dict[str, Any]]:
    """Parse HTML content and extract basic content blocks."""
    blocks: List[Dict[str, Any]] = []

    try:
        from lxml import html as lxml_html
        doc = lxml_html.fromstring(html_content)
    except Exception:
        # Fallback: regex-based extraction
        return _regex_extract_blocks(html_content)

    body = doc.find(".//body")
    if body is None:
        body = doc

    for el in body.iter():
        tag = el.tag if isinstance(el.tag, str) else ""
        tag_lower = tag.lower()

        # Headings
        if tag_lower in ("h1", "h2", "h3", "h4", "h5", "h6"):
            text = (el.text_content() or "").strip()
            if text:
                blocks.append({
                    "id": _make_id("block"),
                    "type": "heading",
                    "content": text,
                    "headingLevel": tag_lower,
                })

        # Paragraphs
        elif tag_lower == "p":
            text = (el.text_content() or "").strip()
            if text and len(text) > 3:  # skip trivial empty paragraphs
                # Get inner HTML for rich text
                from lxml import html as lxml_html
                inner = lxml_html.tostring(el, encoding="unicode")
                blocks.append({
                    "id": _make_id("block"),
                    "type": "text",
                    "content": inner,
                })

        # Images
        elif tag_lower == "img":
            src = el.get("src", "")
            if src:
                # Try to extract from ZIP if it's a relative path
                if not src.startswith(("http://", "https://", "data:")):
                    media_id = _extract_media_file(src, zf, media_store)
                    if media_id:
                        src = f"/api/media/{media_id}"
                blocks.append({
                    "id": _make_id("block"),
                    "type": "image",
                    "content": src,
                    "image": src,
                    "alt": el.get("alt", ""),
                })

        # Lists
        elif tag_lower in ("ul", "ol"):
            items = []
            for li in el.findall("li"):
                li_text = (li.text_content() or "").strip()
                if li_text:
                    items.append(li_text)
            if items:
                blocks.append({
                    "id": _make_id("block"),
                    "type": "list",
                    "items": items,
                })

    return blocks


def _regex_extract_blocks(html_content: str) -> List[Dict[str, Any]]:
    """Fallback regex-based extraction for when lxml HTML parsing fails."""
    blocks: List[Dict[str, Any]] = []

    # Extract headings
    for m in re.finditer(r"<(h[1-6])[^>]*>(.*?)</\1>", html_content, re.IGNORECASE | re.DOTALL):
        text = re.sub(r"<[^>]+>", "", m.group(2)).strip()
        if text:
            blocks.append({
                "id": _make_id("block"),
                "type": "heading",
                "content": text,
                "headingLevel": m.group(1).lower(),
            })

    # Extract paragraphs
    for m in re.finditer(r"<p[^>]*>(.*?)</p>", html_content, re.IGNORECASE | re.DOTALL):
        text = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        if text and len(text) > 3:
            blocks.append({
                "id": _make_id("block"),
                "type": "text",
                "content": f"<p>{text}</p>",
            })

    return blocks


# ---------------------------------------------------------------------------
# PUBLIC API
# ---------------------------------------------------------------------------

def parse_scorm_package(
    zip_bytes: bytes,
    media_store: Dict[str, Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Parse a SCORM ZIP package and return authoring blocks.

    Args:
        zip_bytes: Raw bytes of the uploaded ZIP file.
        media_store: Local dict that receives extracted media entries for
                     same-request use.  Media is also written through to
                     the configured shared storage backend (local or S3)
                     so other pods can access it after this request.

    Returns:
        Dict with keys:
          status, courseTitle, passingScore, blocks, sourceType,
          scormVersion, warnings
    """
    # 1. Validate ZIP
    if not zipfile.is_zipfile(io.BytesIO(zip_bytes)):
        raise ValueError("The uploaded file is not a valid ZIP archive.")

    with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
        namelist = zf.namelist()

        # 2. Validate imsmanifest.xml
        if "imsmanifest.xml" not in namelist:
            raise ValueError(
                "Invalid SCORM package: imsmanifest.xml not found at the root. "
                "Make sure you're uploading a valid SCORM package."
            )

        # 3. Parse manifest
        manifest_bytes = zf.read("imsmanifest.xml")
        manifest = _parse_manifest(manifest_bytes)

        # 4. Detect CourseForge package
        cf_data = _extract_cf_course_data(zf, manifest["sco_hrefs"])

        if cf_data:
            # ── Lossless import ──
            policy = cf_data.get("policy", {})
            blocks, warnings = _course_def_to_authoring_blocks(cf_data, zf, media_store)

            # Also resolve slide-level background images
            for slide_block in blocks:
                bg = slide_block.get("background")
                if isinstance(bg, dict) and bg.get("type") == "image":
                    src = bg.get("value", "")
                    if src and not src.startswith(("http://", "https://", "data:", "/api/")):
                        media_id = _extract_media_file(src, zf, media_store)
                        if media_id:
                            bg["value"] = f"/api/media/{media_id}"

            return {
                "status": "success",
                "courseTitle": cf_data.get("title", manifest["title"]),
                "passingScore": policy.get("passingScore", 70),
                "blocks": blocks,
                "sourceType": "courseforge",
                "scormVersion": manifest["scorm_version"],
                "warnings": warnings,
            }
        else:
            # ── Best-effort import ──
            blocks, warnings = _import_third_party(
                zf, manifest["sco_hrefs"], manifest["title"], media_store
            )

            return {
                "status": "success",
                "courseTitle": manifest["title"],
                "passingScore": 70,
                "blocks": blocks,
                "sourceType": "third-party",
                "scormVersion": manifest["scorm_version"],
                "warnings": warnings,
            }
