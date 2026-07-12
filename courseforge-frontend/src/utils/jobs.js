/**
 * src/utils/jobs.js
 *
 * Utilities for the async job-based API pattern.
 *
 * Usage:
 *   const { job_id } = await submitJob('/api/upload/pdf', formData);
 *   const result = await pollJobResult(job_id, { onProgress });
 */

import { buildApiUrl } from './api';
import Cookies from 'js-cookie';

const DEFAULT_POLL_INTERVAL_MS = 1500;
const DEFAULT_MAX_WAIT_MS = 10 * 60 * 1000; // 10 minutes

function getAuthHeaders() {
  const token = Cookies.get('courseforge_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Submit a file upload or JSON payload to a job-based endpoint.
 * Returns the { job_id, status } response body.
 */
export async function submitJob(path, body, extraHeaders = {}) {
  const url = buildApiUrl(path);
  const isFormData = body instanceof FormData;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...extraHeaders,
    },
    body: isFormData ? body : (typeof body === 'string' ? body : JSON.stringify(body)),
  });

  if (res.status === 401) {
    Cookies.remove('courseforge_token');
    window.location.href = '/login';
    throw new Error('Session expired. Please log in again.');
  }

  if (!res.ok && res.status !== 202) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed with status ${res.status}`);
  }

  return res.json();
}

/**
 * Poll GET /api/jobs/{job_id}/result until the job completes.
 *
 * @param {string} jobId
 * @param {object} opts
 * @param {function} [opts.onProgress]  Called with (percent: number, status: string)
 * @param {number}   [opts.pollInterval] ms between polls (default 1500)
 * @param {number}   [opts.maxWait]      max total ms to wait (default 10 min)
 * @param {object}   [opts.signal]       AbortSignal to cancel polling
 * @returns {Promise<object>} The completed result payload
 */
export async function pollJobResult(jobId, opts = {}) {
  const {
    onProgress,
    pollInterval = DEFAULT_POLL_INTERVAL_MS,
    maxWait = DEFAULT_MAX_WAIT_MS,
    signal,
  } = opts;

  const deadline = Date.now() + maxWait;
  const headers = getAuthHeaders();

  while (Date.now() < deadline) {
    if (signal?.aborted) throw new DOMException('Polling cancelled', 'AbortError');

    await new Promise(r => setTimeout(r, pollInterval));

    if (signal?.aborted) throw new DOMException('Polling cancelled', 'AbortError');

    const res = await fetch(buildApiUrl(`/api/jobs/${jobId}/result`), { headers });

    if (res.status === 202) {
      // Still running — extract progress and notify caller
      const body = await res.json().catch(() => ({}));
      onProgress?.(body.progress ?? 0, body.status ?? 'running');
      continue;
    }

    if (res.status === 422) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || 'Job failed on the server.');
    }

    if (!res.ok) {
      throw new Error(`Unexpected response ${res.status} while polling job ${jobId}`);
    }

    // 200 → completed, return the payload
    return res.json();
  }

  throw new Error(`Job ${jobId} timed out after ${maxWait / 1000}s`);
}

/**
 * Poll GET /api/jobs/{job_id}/download until complete, then trigger a browser download.
 *
 * @param {string} jobId
 * @param {string} filename   Suggested download filename
 * @param {object} opts       Same options as pollJobResult
 */
export async function pollJobDownload(jobId, filename, opts = {}) {
  const {
    onProgress,
    pollInterval = DEFAULT_POLL_INTERVAL_MS,
    maxWait = DEFAULT_MAX_WAIT_MS,
    signal,
  } = opts;

  const deadline = Date.now() + maxWait;
  const headers = getAuthHeaders();

  while (Date.now() < deadline) {
    if (signal?.aborted) throw new DOMException('Polling cancelled', 'AbortError');

    await new Promise(r => setTimeout(r, pollInterval));

    if (signal?.aborted) throw new DOMException('Polling cancelled', 'AbortError');

    const res = await fetch(buildApiUrl(`/api/jobs/${jobId}/download`), { headers });

    if (res.status === 202) {
      const body = await res.json().catch(() => ({}));
      onProgress?.(body.progress ?? 0, body.status ?? 'running');
      continue;
    }

    if (res.status === 422) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || 'Export job failed on the server.');
    }

    if (!res.ok) {
      throw new Error(`Unexpected response ${res.status} while polling job ${jobId}`);
    }

    // 200 → trigger download
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    return;
  }

  throw new Error(`Export job ${jobId} timed out after ${maxWait / 1000}s`);
}
