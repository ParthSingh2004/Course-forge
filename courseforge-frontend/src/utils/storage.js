import { authFetch } from './api';

/**
 * Create a new course on the server.
 * Falls back to the old localforage behavior signature: returns { id, title, authoringState, createdAt, updatedAt }
 */
export async function createLocalCourse(authoringState) {
  const title = authoringState?.courseTitle?.trim() || 'Untitled Course';
  const res = await authFetch('/api/courses', {
    method: 'POST',
    body: JSON.stringify({ title, authoring_state: authoringState }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to create course');
  }
  const data = await res.json();
  const course = data.course || data;
  return {
    id: course.id,
    title: course.title,
    authoringState: course.authoring_state ?? authoringState,
    createdAt: course.created_at,
    updatedAt: course.updated_at,
  };
}

/**
 * Save / update a course on the server.
 * If id is provided, does PUT; otherwise creates via POST.
 */
export async function saveCourseToBrowser(id, authoringState) {
  const title = authoringState?.courseTitle?.trim() || 'Untitled Course';

  if (id) {
    const res = await authFetch(`/api/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, authoring_state: authoringState }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to save course');
    }
    const data = await res.json();
    const course = data.course || data;
    return {
      id: course.id,
      title: course.title,
      authoringState: course.authoring_state ?? authoringState,
      createdAt: course.created_at,
      updatedAt: course.updated_at,
    };
  }

  // No id → create a new course
  return createLocalCourse(authoringState);
}

/**
 * Fetch all courses for the logged-in user.
 */
export async function getAllLocalCourses() {
  const res = await authFetch('/api/courses');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to fetch courses');
  }
  const data = await res.json();
  const list = Array.isArray(data) ? data : (data.courses || []);
  return list.map((course) => ({
    id: course.id,
    title: course.title,
    authoringState: course.authoring_state,
    createdAt: course.created_at,
    updatedAt: course.updated_at,
  })).sort((a, b) => {
    const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return tb - ta;
  });
}

/**
 * Delete a course on the server (soft-delete).
 */
export async function deleteLocalCourse(id) {
  const res = await authFetch(`/api/courses/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 404) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to delete course');
  }
}
