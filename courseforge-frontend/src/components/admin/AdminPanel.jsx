import { useState, useEffect } from 'react';
import { Building2, Users, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { getAllCompanies, createCompany, getAllUsers, reassignUser, createUser } from '../../utils/admin';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminPanel() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const [activeTab, setActiveTab] = useState(isSuperAdmin ? 'companies' : 'users'); // 'companies' | 'users'
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // New company state
  const [isCreating, setIsCreating] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanySlug, setNewCompanySlug] = useState('');

  // New user state
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newUserRole, setNewUserRole] = useState('author');
  const [newUserCompany, setNewUserCompany] = useState('');

  useEffect(() => {
    loadData();
  }, [isSuperAdmin, user?.company_id, user?.company_name]);

  async function loadData() {
    setIsLoading(true);
    setError('');
    try {
      const [comps, usrs] = await Promise.all([
        isSuperAdmin
          ? getAllCompanies()
          : Promise.resolve([{
              id: user?.company_id,
              name: user?.company_name || 'Your company',
              slug: '',
              is_active: true,
            }].filter(c => c.id)),
        getAllUsers(),
      ]);
      setCompanies(comps);
      setUsers(usrs);
      if (!isSuperAdmin) setActiveTab('users');
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateCompany(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const newComp = await createCompany(newCompanyName, newCompanySlug);
      setCompanies([...companies, newComp]);
      setIsCreating(false);
      setNewCompanyName('');
      setNewCompanySlug('');
      setSuccessMsg(`Company "${newComp.name}" created successfully!`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to create company');
    }
  }

  async function handleCreateUser(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const targetCompanyId = isSuperAdmin ? newUserCompany : user?.company_id;
      if (!targetCompanyId) throw new Error("Please select a company.");
      const newUser = await createUser({
        username: newUsername,
        email: newEmail,
        password: newPassword,
        full_name: newFullName || undefined,
        role: newUserRole,
        company_id: targetCompanyId,
      });
      setUsers([...users, newUser]);
      setIsCreatingUser(false);
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      setNewFullName('');
      setNewUserRole('author');
      setNewUserCompany('');
      setSuccessMsg(`User "${newUser.username}" created successfully!`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to create user');
    }
  }

  async function handleReassignUser(userId, newCompanyId) {
    setError('');
    setSuccessMsg('');
    try {
      const updatedUser = await reassignUser(userId, newCompanyId);
      setUsers(users.map(u => (u.id === userId ? updatedUser : u)));
      setSuccessMsg(`User reassigned successfully!`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to reassign user');
    }
  }

  if (isLoading) {
    return <div style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading administration data...</div>;
  }

  return (
    <div style={{ padding: '1rem 0' }}>
      {/* Admin Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)' }}>
        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab('companies')}
            style={{
              background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer',
              fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px',
              borderBottom: activeTab === 'companies' ? '2px solid var(--brand-red)' : '2px solid transparent',
              color: activeTab === 'companies' ? 'var(--text-primary)' : 'var(--text-muted)'
            }}
          >
            <Building2 size={18} />
            Companies
          </button>
        )}
        <button
          onClick={() => setActiveTab('users')}
          style={{
            background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer',
            fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px',
            borderBottom: activeTab === 'users' ? '2px solid var(--brand-red)' : '2px solid transparent',
            color: activeTab === 'users' ? 'var(--text-primary)' : 'var(--text-muted)'
          }}
        >
          <Users size={18} />
          Users
        </button>
      </div>

      {error && (
        <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}
      {successMsg && (
        <div style={{ background: '#D1FAE5', color: '#047857', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} />
          {successMsg}
        </div>
      )}

      {/* Companies View */}
      {activeTab === 'companies' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Registered Organizations</h3>
            <button
              onClick={() => setIsCreating(!isCreating)}
              className="dash-btn-new"
              style={{ height: '36px', fontSize: '0.9rem' }}
            >
              <Plus size={16} />
              New Company
            </button>
          </div>

          {isCreating && (
            <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
              <h4 style={{ margin: '0 0 1rem 0' }}>Create a New Company</h4>
              <form onSubmit={handleCreateCompany} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Company Name</label>
                  <input
                    type="text"
                    required
                    value={newCompanyName}
                    onChange={e => setNewCompanyName(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                    placeholder="e.g. Acme Corp"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>URL Slug</label>
                  <input
                    type="text"
                    required
                    value={newCompanySlug}
                    onChange={e => setNewCompanySlug(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                    placeholder="e.g. acme-corp"
                  />
                </div>
                <button type="submit" className="dash-btn-new" style={{ height: '38px', fontSize: '0.9rem' }}>
                  Create
                </button>
              </form>
            </div>
          )}

          <div style={{ background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#F8F6F4', borderBottom: '1px solid var(--border-color)' }}>
                <tr>
                  <th style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Name</th>
                  <th style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Slug</th>
                  <th style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {companies.map(company => (
                  <tr key={company.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 500 }}>{company.name}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{company.slug}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '99px', background: company.is_active ? '#D1FAE5' : '#FEE2E2', color: company.is_active ? '#065F46' : '#991B1B' }}>
                        {company.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
                {companies.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No companies found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users View */}
      {activeTab === 'users' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>{isSuperAdmin ? 'Platform Users' : 'Company Users'}</h3>
            <button
              onClick={() => setIsCreatingUser(!isCreatingUser)}
              className="dash-btn-new"
              style={{ height: '36px', fontSize: '0.9rem' }}
            >
              <Plus size={16} />
              New User
            </button>
          </div>

          {isCreatingUser && (
            <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
              <h4 style={{ margin: '0 0 1rem 0' }}>Create a New User</h4>
              <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Username</label>
                  <input type="text" required value={newUsername} onChange={e => setNewUsername(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Email</label>
                  <input type="email" required value={newEmail} onChange={e => setNewEmail(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Full Name <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <input type="text" value={newFullName} onChange={e => setNewFullName(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Password</label>
                  <input type="password" required minLength={6} value={newPassword} onChange={e => setNewPassword(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Role</label>
                  <select required value={newUserRole} onChange={e => setNewUserRole(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <option value="author">Author</option>
                    <option value="company_admin">Company Admin</option>
                    {isSuperAdmin && <option value="super_admin">Super Admin</option>}
                  </select>
                </div>
                {isSuperAdmin ? (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Company</label>
                    <select required value={newUserCompany} onChange={e => setNewUserCompany(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <option value="" disabled>Select a company</option>
                      {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-secondary)' }}>Company</label>
                    <div style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#F8F6F4', color: 'var(--text-secondary)' }}>
                      {user?.company_name || 'Your company'}
                    </div>
                  </div>
                )}
                <button type="submit" className="dash-btn-new" style={{ height: '38px', fontSize: '0.9rem' }}>
                  Create User
                </button>
              </form>
            </div>
          )}

          <div style={{ background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#F8F6F4', borderBottom: '1px solid var(--border-color)' }}>
                <tr>
                  <th style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>User</th>
                  <th style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Role</th>
                  <th style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Organization</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 500 }}>{u.username}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '4px', background: '#F3F4F6', color: '#374151', textTransform: 'uppercase' }}>
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {isSuperAdmin ? (
                        <select
                          value={u.company_id || ''}
                          onChange={(e) => handleReassignUser(u.id, e.target.value)}
                          style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.85rem', width: '200px' }}
                        >
                          <option value="" disabled>Select Company</option>
                          {companies.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          {user?.company_name || companies.find(c => c.id === u.company_id)?.name || 'Your company'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
