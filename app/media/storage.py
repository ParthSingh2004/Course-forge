"""
CourseForge — Unified Media Storage Abstraction.

Supports two backends, selected via the MEDIA_BACKEND environment variable:

  MEDIA_BACKEND=local  (default)
      Stores files in the local ``media/`` directory and serves them through
      the ``/api/media/{media_id}`` FastAPI endpoint.  Suitable for local
      development and single-pod deployments.

  MEDIA_BACKEND=s3
      Stores files in an S3-compatible bucket (AWS S3, MinIO, GCS HMAC, etc.).
      The endpoint returns a presigned URL that the client fetches directly,
      or, if presigning is disabled, proxies through ``/api/media/{media_id}``.
      Suitable for multi-pod / Kubernetes deployments.

Public API (used throughout the rest of the codebase):
    await put_media(media_id, filename, data, mime)   → preview_url: str
    await get_media(media_id)                          → dict | None
    await delete_media(media_id)                       → None

Environment variables for S3 backend:
    S3_ENDPOINT      e.g. http://minio:9000 or https://s3.amazonaws.com
    S3_BUCKET        e.g. courseforge-media
    S3_ACCESS_KEY    Access key / Key ID
    S3_SECRET_KEY    Secret key
    S3_REGION        e.g. us-east-1  (default: us-east-1)
    S3_PRESIGN       "true" | "false"  — return presigned URLs (default: false)
    S3_PRESIGN_TTL   Seconds for presigned URL TTL (default: 3600)
"""

from __future__ import annotations

import io
import os
import logging
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Abstract base
# ---------------------------------------------------------------------------

class MediaBackend(ABC):
    """Interface every storage backend must implement."""

    @abstractmethod
    async def put(
        self,
        media_id: str,
        filename: str,
        data: bytes,
        mime: str,
    ) -> str:
        """
        Persist *data* and return a URL string the client can use to retrieve
        the asset (either a direct URL or ``/api/media/{media_id}``).
        """

    @abstractmethod
    async def get(self, media_id: str) -> Optional[dict]:
        """
        Return ``{"bytes": bytes, "mime": str, "filename": str}`` or ``None``
        if the asset does not exist.
        """

    @abstractmethod
    async def delete(self, media_id: str) -> None:
        """Remove the asset. No-op if it doesn't exist."""

    # ── Raw-key helpers for job tmp/result storage ───────────────────────────

    @abstractmethod
    async def put_raw(self, key: str, data: bytes, mime: str) -> None:
        """Store *data* under an arbitrary *key* (no URL returned)."""

    @abstractmethod
    async def get_bytes(self, key: str) -> bytes:
        """Return raw bytes stored under *key*. Raises KeyError if missing."""

    @abstractmethod
    async def delete_key(self, key: str) -> None:
        """Delete an arbitrary *key*. No-op if it doesn't exist."""


# ---------------------------------------------------------------------------
# Local backend  (in-process dict + media/ folder for larger files)
# ---------------------------------------------------------------------------

class LocalMediaBackend(MediaBackend):
    """
    Development/single-pod backend.

    Stores binary blobs in an in-memory dict (fast for small files used during
    authoring) and also writes them to ``media/<media_id>.<ext>`` so they
    survive across requests in the same process.  Not safe for multi-pod
    deployments but keeps parity with the old ``_MEDIA_STORE`` behaviour.
    """

    def __init__(self, media_dir: str = "media"):
        self._store: dict[str, dict] = {}
        self._media_dir = Path(media_dir)
        self._media_dir.mkdir(exist_ok=True)

    async def put(self, media_id: str, filename: str, data: bytes, mime: str) -> str:
        self._store[media_id] = {"filename": filename, "bytes": data, "mime": mime}
        # Also persist to disk so large files survive if memory is tight
        ext = filename.rsplit(".", 1)[-1] if "." in filename else "bin"
        disk_path = self._media_dir / f"{media_id}.{ext}"
        try:
            disk_path.write_bytes(data)
        except Exception as exc:
            logger.warning("LocalMediaBackend: could not write %s to disk: %s", media_id, exc)
        return f"/api/media/{media_id}"

    async def get(self, media_id: str) -> Optional[dict]:
        # Check in-memory first
        if media_id in self._store:
            return self._store[media_id]
        # Fall back to disk (survives process restarts in dev)
        for path in self._media_dir.glob(f"{media_id}.*"):
            try:
                data = path.read_bytes()
                ext = path.suffix.lstrip(".")
                mime = _ext_to_mime(ext)
                entry = {"filename": path.name, "bytes": data, "mime": mime}
                self._store[media_id] = entry  # cache back
                return entry
            except Exception as exc:
                logger.warning("LocalMediaBackend: disk read failed for %s: %s", media_id, exc)
        return None

    async def delete(self, media_id: str) -> None:
        self._store.pop(media_id, None)
        for path in self._media_dir.glob(f"{media_id}.*"):
            try:
                path.unlink(missing_ok=True)
            except Exception:
                pass

    async def put_raw(self, key: str, data: bytes, mime: str) -> None:
        """Store raw bytes under an arbitrary slash-separated key."""
        self._store[f"__raw__{key}"] = {"filename": key, "bytes": data, "mime": mime}
        # Optionally persist to disk (replace slashes with underscores)
        safe_name = key.replace("/", "_")
        disk_path = self._media_dir / f"__raw__{safe_name}"
        try:
            disk_path.write_bytes(data)
        except Exception as exc:
            logger.warning("LocalMediaBackend.put_raw: could not write %s: %s", key, exc)

    async def get_bytes(self, key: str) -> bytes:
        """Retrieve raw bytes stored under *key*."""
        entry = self._store.get(f"__raw__{key}")
        if entry:
            return entry["bytes"]
        # Fall back to disk
        safe_name = key.replace("/", "_")
        disk_path = self._media_dir / f"__raw__{safe_name}"
        if disk_path.exists():
            return disk_path.read_bytes()
        raise KeyError(f"Raw key not found: {key}")

    async def delete_key(self, key: str) -> None:
        self._store.pop(f"__raw__{key}", None)
        safe_name = key.replace("/", "_")
        disk_path = self._media_dir / f"__raw__{safe_name}"
        try:
            disk_path.unlink(missing_ok=True)
        except Exception:
            pass


# ---------------------------------------------------------------------------
# S3 backend  (MinIO / AWS S3 / GCS HMAC)
# ---------------------------------------------------------------------------

class S3MediaBackend(MediaBackend):
    """
    Production/multi-pod backend.

    Stores assets in an S3-compatible object store.  All pods share the same
    bucket, so media uploaded by Pod A is immediately available to Pod B.
    """

    def __init__(
        self,
        endpoint: str,
        bucket: str,
        access_key: str,
        secret_key: str,
        region: str = "us-east-1",
        presign: bool = False,
        presign_ttl: int = 3600,
    ):
        self._endpoint = endpoint
        self._bucket = bucket
        self._access_key = access_key
        self._secret_key = secret_key
        self._region = region
        self._presign = presign
        self._presign_ttl = presign_ttl
        self._client = None  # lazy init

    def _get_client(self):
        """Lazily create the aioboto3 session/client."""
        if self._client is None:
            try:
                import aioboto3  # type: ignore
            except ImportError as exc:
                raise RuntimeError(
                    "aioboto3 is required for S3 media backend. "
                    "Run: pip install aioboto3"
                ) from exc
            self._session = aioboto3.Session(
                aws_access_key_id=self._access_key,
                aws_secret_access_key=self._secret_key,
                region_name=self._region,
            )
        return self._session

    def _object_key(self, media_id: str, filename: str) -> str:
        ext = filename.rsplit(".", 1)[-1] if "." in filename else "bin"
        return f"media/{media_id}.{ext}"

    async def _ensure_bucket(self, s3):
        """Create the bucket if it doesn't already exist."""
        try:
            await s3.head_bucket(Bucket=self._bucket)
        except Exception:
            try:
                if self._region == "us-east-1":
                    await s3.create_bucket(Bucket=self._bucket)
                else:
                    await s3.create_bucket(
                        Bucket=self._bucket,
                        CreateBucketConfiguration={"LocationConstraint": self._region},
                    )
                logger.info("S3MediaBackend: created bucket %r", self._bucket)
            except Exception as exc:
                logger.warning("S3MediaBackend: bucket creation failed: %s", exc)

    async def put(self, media_id: str, filename: str, data: bytes, mime: str) -> str:
        key = self._object_key(media_id, filename)
        session = self._get_client()
        async with session.client(
            "s3",
            endpoint_url=self._endpoint or None,
        ) as s3:
            await self._ensure_bucket(s3)
            await s3.put_object(
                Bucket=self._bucket,
                Key=key,
                Body=data,
                ContentType=mime,
                Metadata={"original-filename": filename},
            )
        logger.debug("S3MediaBackend: stored %s as %s", media_id, key)

        if self._presign:
            async with session.client("s3", endpoint_url=self._endpoint or None) as s3:
                url = await s3.generate_presigned_url(
                    "get_object",
                    Params={"Bucket": self._bucket, "Key": key},
                    ExpiresIn=self._presign_ttl,
                )
            return url
        return f"/api/media/{media_id}"

    async def get(self, media_id: str) -> Optional[dict]:
        session = self._get_client()
        # We need to find the key — list objects with the media_id prefix
        async with session.client("s3", endpoint_url=self._endpoint or None) as s3:
            try:
                resp = await s3.list_objects_v2(
                    Bucket=self._bucket, Prefix=f"media/{media_id}."
                )
                contents = resp.get("Contents", [])
                if not contents:
                    return None
                key = contents[0]["Key"]
                obj = await s3.get_object(Bucket=self._bucket, Key=key)
                data = await obj["Body"].read()
                mime = obj.get("ContentType", "application/octet-stream")
                filename = obj.get("Metadata", {}).get("original-filename", key.split("/")[-1])
                return {"filename": filename, "bytes": data, "mime": mime}
            except Exception as exc:
                logger.warning("S3MediaBackend: get failed for %s: %s", media_id, exc)
                return None

    async def delete(self, media_id: str) -> None:
        session = self._get_client()
        async with session.client("s3", endpoint_url=self._endpoint or None) as s3:
            try:
                resp = await s3.list_objects_v2(
                    Bucket=self._bucket, Prefix=f"media/{media_id}."
                )
                for obj in resp.get("Contents", []):
                    await s3.delete_object(Bucket=self._bucket, Key=obj["Key"])
            except Exception as exc:
                logger.warning("S3MediaBackend: delete failed for %s: %s", media_id, exc)

    async def put_raw(self, key: str, data: bytes, mime: str) -> None:
        """Store raw bytes under an arbitrary key in S3."""
        session = self._get_client()
        async with session.client("s3", endpoint_url=self._endpoint or None) as s3:
            await self._ensure_bucket(s3)
            await s3.put_object(
                Bucket=self._bucket,
                Key=key,
                Body=data,
                ContentType=mime,
            )

    async def get_bytes(self, key: str) -> bytes:
        """Retrieve raw bytes stored under *key* from S3."""
        session = self._get_client()
        async with session.client("s3", endpoint_url=self._endpoint or None) as s3:
            try:
                obj = await s3.get_object(Bucket=self._bucket, Key=key)
                return await obj["Body"].read()
            except Exception as exc:
                raise KeyError(f"Raw key not found in S3: {key}") from exc

    async def delete_key(self, key: str) -> None:
        """Delete an arbitrary key from S3."""
        session = self._get_client()
        async with session.client("s3", endpoint_url=self._endpoint or None) as s3:
            try:
                await s3.delete_object(Bucket=self._bucket, Key=key)
            except Exception as exc:
                logger.warning("S3MediaBackend: delete_key failed for %s: %s", key, exc)


# ---------------------------------------------------------------------------
# Factory — picks backend from environment
# ---------------------------------------------------------------------------

_backend: Optional[MediaBackend] = None


def get_storage() -> MediaBackend:
    """
    Return the singleton media backend.

    Call this once during app startup (or lazily on first use).
    Thread-safe for reading; the singleton is set once at startup.
    """
    global _backend
    if _backend is None:
        _backend = _build_backend()
    return _backend


def _build_backend() -> MediaBackend:
    backend_type = os.getenv("MEDIA_BACKEND", "local").strip().lower()
    if backend_type == "s3":
        endpoint = os.getenv("S3_ENDPOINT", "")
        bucket = os.getenv("S3_BUCKET", "courseforge-media")
        access_key = os.getenv("S3_ACCESS_KEY", "")
        secret_key = os.getenv("S3_SECRET_KEY", "")
        region = os.getenv("S3_REGION", "us-east-1")
        presign = os.getenv("S3_PRESIGN", "false").lower() == "true"
        presign_ttl = int(os.getenv("S3_PRESIGN_TTL", "3600"))
        logger.info(
            "MediaBackend: S3 (endpoint=%r, bucket=%r, presign=%s)",
            endpoint or "AWS",
            bucket,
            presign,
        )
        return S3MediaBackend(
            endpoint=endpoint,
            bucket=bucket,
            access_key=access_key,
            secret_key=secret_key,
            region=region,
            presign=presign,
            presign_ttl=presign_ttl,
        )
    else:
        media_dir = os.getenv("LOCAL_MEDIA_DIR", "media")
        logger.info("MediaBackend: local (dir=%r)", media_dir)
        return LocalMediaBackend(media_dir=media_dir)


# ---------------------------------------------------------------------------
# Convenience wrappers (import these instead of calling get_storage() directly)
# ---------------------------------------------------------------------------

async def put_media(media_id: str, filename: str, data: bytes, mime: str) -> str:
    """Store media bytes and return a URL for client access."""
    return await get_storage().put(media_id, filename, data, mime)


async def get_media(media_id: str) -> Optional[dict]:
    """Retrieve stored media. Returns dict with 'bytes', 'mime', 'filename' or None."""
    return await get_storage().get(media_id)


async def delete_media(media_id: str) -> None:
    """Delete a stored media asset."""
    await get_storage().delete(media_id)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _ext_to_mime(ext: str) -> str:
    _map = {
        "mp3": "audio/mpeg",
        "mp4": "video/mp4",
        "webm": "video/webm",
        "ogg": "audio/ogg",
        "wav": "audio/wav",
        "m4a": "audio/mp4",
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "gif": "image/gif",
        "webp": "image/webp",
        "svg": "image/svg+xml",
        "pdf": "application/pdf",
    }
    return _map.get(ext.lower(), "application/octet-stream")
