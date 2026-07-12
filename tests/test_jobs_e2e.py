import os
import sys
import shutil
import asyncio
from pathlib import Path
from unittest.mock import patch, MagicMock

# Configure test environment variables BEFORE importing app modules
TEST_DB_FILE = "./test_courseforge.db"
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{TEST_DB_FILE}"
os.environ["JOB_QUEUE_BACKEND"] = "memory"
os.environ["MEDIA_BACKEND"] = "local"
os.environ["LOCAL_MEDIA_DIR"] = "./test_media"
os.environ["GEMINI_API_KEY"] = "mock_gemini_api_key_for_testing"

import pytest
from httpx import AsyncClient

# Import DB helpers and app
from app.db.database import init_db, engine
from app.jobs.queue import get_queue
from main import app

@pytest.fixture(autouse=True)
async def setup_test_environment():
    # Clean previous test artifacts
    if os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass
    if os.path.exists("./test_media"):
        try:
            shutil.rmtree("./test_media")
        except Exception:
            pass

    # Initialize tables
    await init_db()

    # Start queue
    queue = get_queue()
    await queue.start()

    yield

    # Stop queue
    await queue.stop()

    # Dispose of engine pool
    await engine.dispose()

    # Clean up test files
    if os.path.exists(TEST_DB_FILE):
        try:
            os.remove(TEST_DB_FILE)
        except Exception:
            pass
    if os.path.exists("./test_media"):
        try:
            shutil.rmtree("./test_media")
        except Exception:
            pass

@pytest.mark.asyncio
async def test_pdf_upload_flow():
    mock_slides = [
        {"title": "Slide 1", "type": "slide", "elements": [{"type": "text", "text": "Hello PDF"}]}
    ]
    with patch("app.jobs.workers.extract_pdf_slides", return_value=mock_slides) as mock_parser:
        async with AsyncClient(app=app, base_url="http://test") as client:
            files = {"file": ("test.pdf", b"%PDF-1.4 mock content", "application/pdf")}
            response = await client.post("/api/upload/pdf", files=files)
            assert response.status_code == 202
            data = response.json()
            assert "job_id" in data
            job_id = data["job_id"]

            # Poll for completion
            for _ in range(30):
                await asyncio.sleep(0.1)
                status_resp = await client.get(f"/api/jobs/{job_id}")
                assert status_resp.status_code == 200
                job_data = status_resp.json()
                if job_data["status"] == "completed":
                    break
                assert job_data["status"] in ("pending", "running")
            else:
                pytest.fail("PDF upload job did not complete in time")

            # Check result
            result_resp = await client.get(f"/api/jobs/{job_id}/result")
            assert result_resp.status_code == 200
            res_data = result_resp.json()
            assert res_data["status"] == "success"
            assert res_data["blocks"] == mock_slides
            mock_parser.assert_called_once()

@pytest.mark.asyncio
async def test_pptx_upload_flow():
    mock_slides = [
        {"title": "Slide 1", "type": "slide", "elements": [{"type": "text", "text": "Hello PPTX"}]}
    ]
    with patch("app.jobs.workers.extract_slides", return_value=mock_slides) as mock_parser:
        async with AsyncClient(app=app, base_url="http://test") as client:
            files = {"file": ("test.pptx", b"PK mock pptx zip content", "application/vnd.openxmlformats-officedocument.presentationml.presentation")}
            response = await client.post("/api/upload/pptx", files=files)
            assert response.status_code == 202
            job_id = response.json()["job_id"]

            for _ in range(30):
                await asyncio.sleep(0.1)
                status_resp = await client.get(f"/api/jobs/{job_id}")
                job_data = status_resp.json()
                if job_data["status"] == "completed":
                    break
            else:
                pytest.fail("PPTX upload job did not complete in time")

            result_resp = await client.get(f"/api/jobs/{job_id}/result")
            assert result_resp.status_code == 200
            res_data = result_resp.json()
            assert res_data["status"] == "success"
            assert res_data["blocks"] == mock_slides
            mock_parser.assert_called_once()

@pytest.mark.asyncio
async def test_scorm_upload_flow():
    mock_result = {
        "courseTitle": "Mock SCORM Course",
        "passingScore": 80.0,
        "blocks": [{"title": "SCORM Slide 1", "type": "slide", "elements": []}],
        "warnings": []
    }
    with patch("app.jobs.workers.parse_scorm_package", return_value=mock_result) as mock_parser:
        async with AsyncClient(app=app, base_url="http://test") as client:
            files = {"file": ("test.zip", b"PK mock scorm content", "application/zip")}
            response = await client.post("/api/upload/scorm", files=files)
            assert response.status_code == 202
            job_id = response.json()["job_id"]

            for _ in range(30):
                await asyncio.sleep(0.1)
                status_resp = await client.get(f"/api/jobs/{job_id}")
                job_data = status_resp.json()
                if job_data["status"] == "completed":
                    break
            else:
                pytest.fail("SCORM upload job did not complete in time")

            result_resp = await client.get(f"/api/jobs/{job_id}/result")
            assert result_resp.status_code == 200
            res_data = result_resp.json()
            assert res_data["courseTitle"] == "Mock SCORM Course"
            mock_parser.assert_called_once()

@pytest.mark.asyncio
async def test_ai_generate_course_flow():
    mock_result = {
        "status": "success",
        "courseTitle": "AI Generated Topic",
        "passingScore": 75,
        "slides": [{"title": "Slide A", "type": "slide", "elements": []}]
    }
    with patch("app.jobs.workers._run_ai_generate_course_logic", return_value=mock_result) as mock_gen:
        async with AsyncClient(app=app, base_url="http://test") as client:
            payload = {
                "prompt": "Test AI course prompt",
                "num_slides": 2,
                "image_type": "none"
            }
            response = await client.post("/api/ai/generate-course", json=payload)
            assert response.status_code == 202
            job_id = response.json()["job_id"]

            for _ in range(30):
                await asyncio.sleep(0.1)
                status_resp = await client.get(f"/api/jobs/{job_id}")
                job_data = status_resp.json()
                if job_data["status"] == "completed":
                    break
            else:
                pytest.fail("AI generate course job did not complete in time")

            result_resp = await client.get(f"/api/jobs/{job_id}/result")
            assert result_resp.status_code == 200
            res_data = result_resp.json()
            assert res_data["courseTitle"] == "AI Generated Topic"
            mock_gen.assert_called_once()

@pytest.mark.asyncio
async def test_scorm_export_flow():
    async with AsyncClient(app=app, base_url="http://test") as client:
        payload = {
            "title": "E2E SCORM 1.2 Export",
            "blocks": [
                {
                    "id": "slide_1",
                    "title": "Slide One",
                    "type": "slide",
                    "elements": [{"id": "el_1", "type": "text", "content": "Testing export 1.2"}]
                }
            ],
            "policy": {
                "passingScore": 80.0,
                "maxAttempts": 3,
                "lockOnPass": False,
                "lockOnExhaust": True
            },
            "theme": None
        }
        response = await client.post("/api/export/scorm", json=payload)
        assert response.status_code == 202
        job_id = response.json()["job_id"]

        for _ in range(30):
            await asyncio.sleep(0.1)
            status_resp = await client.get(f"/api/jobs/{job_id}")
            job_data = status_resp.json()
            if job_data["status"] == "completed":
                break
        else:
            pytest.fail("SCORM 1.2 export job did not complete in time")

        download_resp = await client.get(f"/api/jobs/{job_id}/download")
        assert download_resp.status_code == 200
        assert download_resp.headers["content-type"] == "application/zip"
        assert len(download_resp.content) > 100

@pytest.mark.asyncio
async def test_scorm_2004_export_flow():
    async with AsyncClient(app=app, base_url="http://test") as client:
        payload = {
            "title": "E2E SCORM 2004 Export",
            "blocks": [
                {
                    "id": "slide_1",
                    "title": "Slide One",
                    "type": "slide",
                    "elements": [{"id": "el_1", "type": "text", "content": "Testing export 2004"}]
                }
            ],
            "policy": {
                "passingScore": 80.0,
                "maxAttempts": 3,
                "lockOnPass": False,
                "lockOnExhaust": True
            },
            "theme": None
        }
        response = await client.post("/api/export/scorm-2004", json=payload)
        assert response.status_code == 202
        job_id = response.json()["job_id"]

        for _ in range(30):
            await asyncio.sleep(0.1)
            status_resp = await client.get(f"/api/jobs/{job_id}")
            job_data = status_resp.json()
            if job_data["status"] == "completed":
                break
        else:
            pytest.fail("SCORM 2004 export job did not complete in time")

        download_resp = await client.get(f"/api/jobs/{job_id}/download")
        assert download_resp.status_code == 200
        assert download_resp.headers["content-type"] == "application/zip"
        assert len(download_resp.content) > 100

@pytest.mark.asyncio
async def test_job_failure_flow():
    with patch("app.jobs.workers.extract_pdf_slides", side_effect=ValueError("Invalid PDF format test error")):
        async with AsyncClient(app=app, base_url="http://test") as client:
            files = {"file": ("test.pdf", b"broken pdf data", "application/pdf")}
            response = await client.post("/api/upload/pdf", files=files)
            assert response.status_code == 202
            job_id = response.json()["job_id"]

            for _ in range(30):
                await asyncio.sleep(0.1)
                status_resp = await client.get(f"/api/jobs/{job_id}")
                job_data = status_resp.json()
                if job_data["status"] == "failed":
                    break
            else:
                pytest.fail("Job did not fail as expected")

            result_resp = await client.get(f"/api/jobs/{job_id}/result")
            assert result_resp.status_code == 422
            assert "Invalid PDF format test error" in result_resp.json()["detail"]
