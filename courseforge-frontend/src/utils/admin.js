import { authFetch } from './api';

export async function getAllCompanies() {
  const res = await authFetch('/api/admin/companies');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to fetch companies');
  }
  return res.json();
}

export async function createCompany(name, slug) {
  const res = await authFetch('/api/admin/companies', {
    method: 'POST',
    body: JSON.stringify({ name, slug }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to create company');
  }
  return res.json();
}

export async function getAllUsers() {
  const res = await authFetch('/api/admin/users');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to fetch users');
  }
  return res.json();
}

export async function createUser(userData) {
  const res = await authFetch('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to create user');
  }
  return res.json();
}

export async function reassignUser(userId, companyId) {
  const res = await authFetch(`/api/admin/users/${userId}/company`, {
    method: 'PUT',
    body: JSON.stringify({ company_id: companyId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to reassign user');
  }
  return res.json();
}
