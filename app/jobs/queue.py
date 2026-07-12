"""
app/jobs/queue.py

Queue abstraction layer for CourseForge background jobs.

In development (JOB_QUEUE_BACKEND=memory, the default), an asyncio.Queue
drives a single in-process worker loop. In production, set:
    JOB_QUEUE_BACKEND=redis
    REDIS_URL=redis://redis-service:6379/0
and the RedisJobQueue stub can be wired to RQ/arq without any API changes.
"""
from __future__ import annotations

import asyncio
import logging
import os
from abc import ABC, abstractmethod
from typing import Any, Callable, Coroutine, Dict

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Abstract base
# ---------------------------------------------------------------------------

class JobQueue(ABC):
    @abstractmethod
    async def enqueue(self, job_id: str, job_type: str, payload: Dict[str, Any]) -> None:
        """Add a job to the queue for background processing."""

    @abstractmethod
    async def start(self) -> None:
        """Start the worker loop (if any). Called from app lifespan."""

    @abstractmethod
    async def stop(self) -> None:
        """Gracefully drain and stop the worker loop. Called from app lifespan."""


# ---------------------------------------------------------------------------
# In-memory implementation (development / single-pod)
# ---------------------------------------------------------------------------

class InMemoryJobQueue(JobQueue):
    """
    Simple asyncio.Queue-backed job queue.
    A single background asyncio Task drains the queue and calls registered
    worker coroutines. Safe for local development and single-pod production.
    Items are lost on restart — use Redis-backed queue for durability.
    """

    def __init__(self) -> None:
        self._queue: asyncio.Queue[Dict[str, Any]] = asyncio.Queue()
        self._handlers: Dict[str, Callable[..., Coroutine]] = {}
        self._worker_task: asyncio.Task | None = None

    def register(self, job_type: str, handler: Callable[..., Coroutine]) -> None:
        """Register an async handler function for a given job_type."""
        self._handlers[job_type] = handler

    async def enqueue(self, job_id: str, job_type: str, payload: Dict[str, Any]) -> None:
        await self._queue.put({"job_id": job_id, "job_type": job_type, "payload": payload})
        logger.info("[JobQueue] Enqueued job %s (%s)", job_id, job_type)

    async def start(self) -> None:
        self._worker_task = asyncio.create_task(self._worker_loop(), name="job-queue-worker")
        logger.info("[JobQueue] In-memory worker started.")

    async def stop(self) -> None:
        if self._worker_task:
            self._worker_task.cancel()
            try:
                await self._worker_task
            except asyncio.CancelledError:
                pass
        logger.info("[JobQueue] In-memory worker stopped.")

    async def _worker_loop(self) -> None:
        """Drain the queue indefinitely, running one job at a time."""
        while True:
            item = await self._queue.get()
            job_id = item["job_id"]
            job_type = item["job_type"]
            payload = item["payload"]
            handler = self._handlers.get(job_type)
            if handler is None:
                logger.warning("[JobQueue] No handler registered for job_type=%s", job_type)
                self._queue.task_done()
                continue
            try:
                logger.info("[JobQueue] Running job %s (%s)", job_id, job_type)
                await handler(job_id, payload)
                logger.info("[JobQueue] Completed job %s (%s)", job_id, job_type)
            except Exception as exc:
                logger.exception("[JobQueue] Job %s (%s) raised an exception: %s", job_id, job_type, exc)
            finally:
                self._queue.task_done()


# ---------------------------------------------------------------------------
# Redis stub (production — wire to RQ/arq when ready)
# ---------------------------------------------------------------------------

class RedisJobQueue(JobQueue):
    """
    Placeholder for a Redis-backed queue implementation.
    To activate: set JOB_QUEUE_BACKEND=redis and REDIS_URL in environment.
    Replace this stub with an arq/RQ implementation when needed.
    """

    async def enqueue(self, job_id: str, job_type: str, payload: Dict[str, Any]) -> None:
        raise NotImplementedError("RedisJobQueue.enqueue not yet implemented.")

    async def start(self) -> None:
        raise NotImplementedError("RedisJobQueue.start not yet implemented.")

    async def stop(self) -> None:
        raise NotImplementedError("RedisJobQueue.stop not yet implemented.")


# ---------------------------------------------------------------------------
# Factory
# ---------------------------------------------------------------------------

_queue_instance: JobQueue | None = None


def get_queue() -> JobQueue:
    """
    Return the singleton queue instance.
    Must be called after init_queue() has been called (i.e. inside lifespan).
    """
    if _queue_instance is None:
        raise RuntimeError("Job queue has not been initialized. Call init_queue() first.")
    return _queue_instance


def init_queue() -> JobQueue:
    """
    Create and return a JobQueue based on the JOB_QUEUE_BACKEND env var.
    Registers all known worker handlers.
    """
    global _queue_instance
    backend = os.getenv("JOB_QUEUE_BACKEND", "memory").lower()

    if backend == "redis":
        _queue_instance = RedisJobQueue()
    else:
        _queue_instance = InMemoryJobQueue()

    # Register handlers (imported here to avoid circular imports)
    if isinstance(_queue_instance, InMemoryJobQueue):
        from app.jobs.workers import (
            run_upload_pdf,
            run_upload_pptx,
            run_upload_scorm,
            run_export_scorm,
            run_export_scorm_2004,
            run_ai_generate_course,
        )
        _queue_instance.register("upload_pdf", run_upload_pdf)
        _queue_instance.register("upload_pptx", run_upload_pptx)
        _queue_instance.register("upload_scorm", run_upload_scorm)
        _queue_instance.register("export_scorm", run_export_scorm)
        _queue_instance.register("export_scorm_2004", run_export_scorm_2004)
        _queue_instance.register("ai_generate_course", run_ai_generate_course)

    return _queue_instance
