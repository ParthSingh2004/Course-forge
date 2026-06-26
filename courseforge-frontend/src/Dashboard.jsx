import { useEffect, useState } from 'react';
import { Book, Award, Gamepad2, Layers, BookOpen, FolderOpen, Plus, Trash2, Clock, ChevronRight, Sparkles, Upload, LogOut } from 'lucide-react';
import { deleteLocalCourse, getAllLocalCourses } from './utils/storage';
import { useAuth } from './contexts/AuthContext';
import AdminPanel from './components/admin/AdminPanel';

// Google Fonts import via style tag
const fontStyle = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

  :root {
    --bg-page: #FFE8D6;
    --bg-card: #FFFFFF;
    --border-color: #EAE6E2;
    --text-primary: #1A1A1A;
    --text-secondary: #5A5855;
    --text-muted: #7A7875;
    --brand-red: #E36E2C;
    --brand-red-hover: #B4460B;
    --brand-green: #10B981;
    --brand-blue: #3B82F6;
  }

  .dash-root * {
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
  }

  .dash-root {
    font-family: 'Outfit', sans-serif;
    background-color: var(--bg-page);
    min-height: 100vh;
    color: var(--text-primary);
  }

  /* ── Top bar ── */
  .dash-topbar {
    background-color: #FFDABF;
    border-bottom: 1px solid var(--border-color);
    padding: 0 2.5rem;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .dash-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .dash-brand-icon {
    width: 24px;
    height: 24px;
    color: var(--brand-red);
    flex-shrink: 0;
  }

  .dash-brand-name {
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.01em;
  }

  .dash-brand-divider {
    width: 1px;
    height: 18px;
    background: var(--border-color);
    margin: 0 12px;
  }

  .dash-brand-sub {
    font-size: 0.82rem;
    font-weight: 500;
    color: var(--text-muted);
  }

  .dash-topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .dash-pill {
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--brand-red);
    background: rgba(139, 26, 26, 0.05);
    border: 1px solid rgba(139, 26, 26, 0.15);
    padding: 4px 12px;
    border-radius: 8px;
  }

  .dash-btn-signout {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #FAF8F6;
    border: 1px solid var(--border-color);
    color: var(--text-secondary);
    padding: 6px 14px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.82rem;
    font-weight: 500;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
  }

  .dash-btn-signout:hover {
    background: #F2EFEA;
    border-color: #DCD7D0;
    color: var(--text-primary);
  }

  /* ── Page body ── */
  .dash-body {
    max-width: 1200px;
    margin: 0 auto;
    padding: 3rem 2.5rem 4rem;
  }

  /* ── Page header ── */
  .dash-page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2.5rem;
  }

  .dash-page-title-block {}

  .dash-page-title {
    font-size: 2.2rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.15;
    margin: 0 0 6px;
    letter-spacing: -0.02em;
  }

  .dash-page-desc {
    font-size: 1rem;
    color: var(--text-muted);
    font-weight: 400;
    margin: 0;
  }

  /* Buttons */
  .dash-btn-ai {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 48px;
    padding: 0 20px;
    background-color: #2E2E2D; /* Black / Dark Charcoal */
    color: #ffffff;
    border: 1px solid #2E2E2D;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 12px;
    transition: background-color 0.15s;
    white-space: nowrap;
    text-decoration: none;
  }

  .dash-btn-ai:hover {
    background-color: #1A1A19;
  }

  .dash-btn-new {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 48px;
    padding: 0 20px;
    background-color: var(--brand-red);
    color: #ffffff;
    border: none;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 12px;
    transition: background-color 0.15s;
    white-space: nowrap;
    text-decoration: none;
  }

  .dash-btn-new:hover {
    background-color: var(--brand-red-hover);
  }

  .dash-btn-import {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 48px;
    padding: 0 20px;
    background-color: #D97706; /* Gold / Amber */
    color: #ffffff;
    border: none;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 12px;
    transition: background-color 0.15s;
    white-space: nowrap;
    text-decoration: none;
  }

  .dash-btn-import:hover {
    background-color: #B45309;
  }

  /* ── Stats row ── */
  .dash-stats {
    display: flex;
    gap: 16px;
    margin-bottom: 2.5rem;
  }

  .dash-stat {
    flex: 1;
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    padding: 16px 20px;
    border-radius: 16px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.01);
  }

  .dash-stat-label {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-muted);
    margin-bottom: 6px;
  }

  .dash-stat-value {
    font-size: 1.6rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1;
  }

  /* ── Error ── */
  .dash-error {
    background: #FDF8F5;
    border: 1px solid #E8DDCD;
    border-left: 4px solid #D85E1B;
    padding: 12px 18px;
    font-size: 0.9rem;
    color: #736F6D;
    border-radius: 10px;
    margin-bottom: 1.5rem;
  }

  /* ── Section label ── */
  .dash-section-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted);
    margin-bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .dash-section-label::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border-color);
  }

  /* ── Loading / Empty ── */
  .dash-loading {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    padding: 4rem 2rem;
    text-align: center;
    font-size: 0.95rem;
    color: var(--text-muted);
    border-radius: 16px;
  }

  .dash-empty {
    background: var(--bg-card);
    border: 2px dashed var(--border-color);
    padding: 5rem 2rem;
    text-align: center;
    border-radius: 16px;
  }

  .dash-empty-icon {
    width: 48px;
    height: 48px;
    color: var(--text-muted);
    margin: 0 auto 1.25rem;
  }

  .dash-empty-title {
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0 0 8px;
  }

  .dash-empty-desc {
    font-size: 0.95rem;
    color: var(--text-muted);
    margin: 0;
    line-height: 1.55;
  }

  /* ── Grid ── */
  .dash-grid {
    display: grid;
    gap: 24px;
  }

  @media (min-width: 700px) {
    .dash-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 1100px) {
    .dash-grid { grid-template-columns: repeat(3, 1fr); }
  }

  /* ── Card ── */
  .dash-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 16px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.015);
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .dash-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
  }

  .dash-card-banner {
    height: 110px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .dash-card-banner-icon {
    color: #ffffff;
    width: 36px;
    height: 36px;
  }

  .dash-card-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
  }

  .dash-card-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0 0 6px;
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .dash-card-meta {
    font-size: 0.9rem;
    color: var(--text-secondary);
    font-weight: 500;
    margin: 0 0 16px;
  }

  /* Progress */
  .dash-card-progress-wrap {
    margin-bottom: 16px;
  }

  .dash-card-progress-bg {
    height: 4px;
    background-color: #FAF8F6;
    border: 1px solid var(--border-color);
    border-radius: 2px;
    overflow: hidden;
    margin-bottom: 6px;
  }

  .dash-card-progress-bar {
    height: 100%;
    border-radius: 2px;
  }

  .dash-card-progress-text {
    font-size: 0.82rem;
    font-weight: 600;
  }

  .dash-card-date {
    display: inline-flex;
    align-items: center;
    font-size: 0.82rem;
    color: var(--text-muted);
    margin: 0 0 16px;
  }

  .dash-card-actions {
    display: flex;
    gap: 8px;
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px solid var(--border-color);
  }

  .dash-btn-open {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 38px;
    padding: 0 12px;
    background: #FAF8F6;
    color: var(--text-primary);
    border: 1px solid var(--border-color);
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    border-radius: 8px;
    transition: background 0.15s, border-color 0.15s;
    white-space: nowrap;
  }

  .dash-btn-open:hover {
    background: #F2EFEA;
    border-color: #DCD7D0;
  }

  .dash-btn-delete {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    background: transparent;
    color: var(--text-muted);
    border: 1px solid var(--border-color);
    cursor: pointer;
    border-radius: 8px;
    transition: color 0.15s, border-color 0.15s, background 0.15s;
  }

  .dash-btn-delete:hover {
    color: #D85E1B;
    border-color: #E8DDCD;
    background: #FDF8F5;
  }

  /* "+ New Course" Dashed Card */
  .dash-card-new {
    background: #FAF8F6;
    border: 2px dashed var(--border-color);
    border-radius: 16px;
    height: 100%;
    min-height: 290px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    cursor: pointer;
    transition: background-color 0.15s, border-color 0.15s;
  }

  .dash-card-new:hover {
    background-color: #F2EFEA;
    border-color: #A09E9B;
  }

  .dash-card-new-icon {
    width: 32px;
    height: 32px;
    color: var(--text-muted);
  }

  .dash-card-new-text {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  @media (max-width: 640px) {
    .dash-topbar { padding: 0 1.25rem; }
    .dash-body { padding: 2rem 1.25rem 3rem; }
    .dash-page-header { flex-direction: column; align-items: flex-start; gap: 1.25rem; }
    .dash-page-title { font-size: 1.8rem; }
    .dash-stats { flex-direction: column; gap: 12px; }
  }
`;

function formatCourseDate(timestamp) {
  if (!timestamp) return 'Unknown date';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export default function Dashboard({ onCreateNew, onOpenCourse, onOpenAIGenerator, onImportScorm }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'company_admin';
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState('courses');

  useEffect(() => {
    let isMounted = true;

    async function loadCourses() {
      try {
        const savedCourses = await getAllLocalCourses();
        if (isMounted) {
          setCourses(savedCourses);
          setError('');
        }
      } catch {
        if (isMounted) {
          setError('Could not load saved courses from this browser.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadCourses();
    return () => { isMounted = false; };
  }, []);

  const handleDelete = async (courseId) => {
    await deleteLocalCourse(courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  return (
    <div className="dash-root">
      <style>{fontStyle}</style>

      {/* Top bar */}
      <header className="dash-topbar">
        <div className="dash-brand">
          <BookOpen className="dash-brand-icon" />
          <span className="dash-brand-name">CourseForge</span>
          <div className="dash-brand-divider" />
          <span className="dash-brand-sub">Authoring Suite</span>
        </div>
        <div className="dash-topbar-right">
          <span className="dash-pill">Dashboard</span>
          {user && (
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginLeft: 8 }}>
              {user.full_name || user.username}
            </span>
          )}
          <button
            onClick={logout}
            className="dash-btn-signout"
            title="Sign out"
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </header>

      {/* Body */}
      <main className="dash-body">
        {isAdmin && (
          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setActiveView('courses')}
              style={{
                background: 'none', border: 'none', padding: '0.5rem 0', cursor: 'pointer',
                fontSize: '1.05rem', fontWeight: 600, 
                borderBottom: activeView === 'courses' ? '2px solid var(--brand-red)' : '2px solid transparent',
                color: activeView === 'courses' ? 'var(--text-primary)' : 'var(--text-muted)'
              }}
            >
              My Courses
            </button>
            <button
              onClick={() => setActiveView('admin')}
              style={{
                background: 'none', border: 'none', padding: '0.5rem 0', cursor: 'pointer',
                fontSize: '1.05rem', fontWeight: 600, 
                borderBottom: activeView === 'admin' ? '2px solid var(--brand-red)' : '2px solid transparent',
                color: activeView === 'admin' ? 'var(--text-primary)' : 'var(--text-muted)'
              }}
            >
              {user?.role === 'super_admin' ? 'Platform Administration' : 'Employee Administration'}
            </button>
          </div>
        )}

        {activeView === 'admin' && isAdmin ? (
          <AdminPanel />
        ) : (
          <>
            {/* Page header */}
            <div className="dash-page-header">
          <div className="dash-page-title-block">
            <h1 className="dash-page-title">My courses</h1>
            <p className="dash-page-desc">
              {courses.length} course{courses.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button type="button" onClick={onOpenAIGenerator} className="dash-btn-ai">
              <Sparkles size={14} />
              Generate with AI
            </button>
            <button type="button" onClick={onCreateNew} className="dash-btn-new">
              <Plus size={14} />
              New course
            </button>
            <label className="dash-btn-import" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              Import SCORM
              <input type="file" accept=".zip" style={{ display: 'none' }} onChange={onImportScorm} />
            </label>
          </div>
        </div>

        {/* Error */}
        {error && <div className="dash-error">{error}</div>}

        {isLoading ? (
          <div className="dash-loading">Loading saved courses…</div>
        ) : courses.length === 0 ? (
          <div className="dash-empty">
            <BookOpen className="dash-empty-icon" />
            <h2 className="dash-empty-title">No courses yet</h2>
            <p className="dash-empty-desc">
              Create a course to start authoring.<br />Saved courses will appear here.
            </p>
          </div>
        ) : (
          <div className="dash-grid">
            {courses.map((course, index) => {
              const slideCount = course.authoringState?.slides?.length || 0;
              


              // Card styling colors/themes
              const themes = [
                { icon: Book, bg: 'linear-gradient(135deg, #FF6B6B, #C93B3B)' },
                { icon: Award, bg: 'linear-gradient(135deg, #3B82F6, #1D4ED8)' },
                { icon: Layers, bg: 'linear-gradient(135deg, #10B981, #047857)' },
                { icon: Gamepad2, bg: 'linear-gradient(135deg, #8B5CF6, #5B21B6)' },
              ];
              const theme = themes[index % themes.length];
              const CardIcon = theme.icon;

              return (
                <article key={course.id} className="dash-card">
                  <div className="dash-card-banner" style={{ background: theme.bg }}>
                    <CardIcon className="dash-card-banner-icon" />
                  </div>
                  <div className="dash-card-body">
                    <h2 className="dash-card-title">{course.title || 'Untitled Course'}</h2>
                    <p className="dash-card-meta">
                      {slideCount} slide{slideCount !== 1 ? 's' : ''}
                    </p>

                    <p className="dash-card-date">
                      <Clock size={12} style={{ marginRight: 6 }} />
                      Edited {formatCourseDate(course.updatedAt)}
                    </p>

                    <div className="dash-card-actions">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course)}
                        className="dash-btn-open"
                      >
                        <FolderOpen size={13} />
                        Open
                        <ChevronRight size={12} style={{ marginLeft: 'auto' }} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(course.id)}
                        className="dash-btn-delete"
                        title="Delete Course"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* "+ New Course" Dashed Card at the end of the grid */}
            <div className="dash-card-new" onClick={onCreateNew}>
              <Plus className="dash-card-new-icon" />
              <span className="dash-card-new-text">New course</span>
            </div>
          </div>
        )}
        </>
        )}
      </main>
    </div>
  );
}
