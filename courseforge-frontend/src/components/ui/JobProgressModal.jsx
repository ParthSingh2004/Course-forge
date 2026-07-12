/**
 * JobProgressModal.jsx
 *
 * A premium-quality modal overlay shown while an async background job is running.
 * Displays animated progress, a status label, and a cancel button.
 *
 * Props:
 *   isOpen      {boolean}  - whether the modal is visible
 *   title       {string}   - modal heading (e.g. "Importing PPTX…")
 *   label       {string}   - subtitle / current step description
 *   progress    {number}   - 0–100 percent complete
 *   onCancel    {function} - called when user clicks Cancel
 *   error       {string}   - if set, shows the error state instead of progress
 */
import React from 'react';
import { X, AlertCircle, Loader2 } from 'lucide-react';

export default function JobProgressModal({ isOpen, title, label, progress, onCancel, error }) {
  if (!isOpen) return null;

  return (
    <div style={styles.backdrop}>
      <div style={styles.panel} role="dialog" aria-modal="true" aria-label={title}>

        {/* Header */}
        <div style={styles.header}>
          <span style={styles.headerTitle}>{title}</span>
          {onCancel && (
            <button style={styles.closeBtn} onClick={onCancel} aria-label="Cancel job">
              <X size={18} />
            </button>
          )}
        </div>

        {/* Body */}
        <div style={styles.body}>
          {error ? (
            /* Error state */
            <div style={styles.errorBox}>
              <AlertCircle size={28} style={{ color: '#f87171', flexShrink: 0 }} />
              <p style={styles.errorText}>{error}</p>
            </div>
          ) : (
            /* Progress state */
            <>
              {/* Spinning icon */}
              <div style={styles.spinnerWrap}>
                <Loader2 size={42} style={styles.spinner} />
              </div>

              {/* Progress bar */}
              <div style={styles.barTrack}>
                <div
                  style={{
                    ...styles.barFill,
                    width: `${Math.min(100, Math.max(2, progress))}%`,
                  }}
                />
              </div>

              {/* Percent label */}
              <span style={styles.percent}>{Math.round(progress)}%</span>

              {/* Step description */}
              {label && <p style={styles.stepLabel}>{label}</p>}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          {error ? (
            <button style={styles.btnPrimary} onClick={onCancel}>
              Close
            </button>
          ) : (
            <button style={styles.btnSecondary} onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </div>

      <style>{spinnerKeyframes}</style>
    </div>
  );
}

const spinnerKeyframes = `
  @keyframes cf-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes cf-bar-pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.75; }
  }
`;

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(10, 10, 20, 0.72)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  panel: {
    width: 420,
    maxWidth: '90vw',
    background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: 20,
    boxShadow: '0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.15)',
    overflow: 'hidden',
    animation: 'none',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: '#e2e8f0',
    fontFamily: 'Inter, system-ui, sans-serif',
    letterSpacing: '-0.01em',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#94a3b8',
    padding: 4,
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.15s',
  },
  body: {
    padding: '28px 24px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  spinnerWrap: {
    width: 68,
    height: 68,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.10) 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 28px rgba(99,102,241,0.25)',
  },
  spinner: {
    color: '#818cf8',
    animation: 'cf-spin 1s linear infinite',
  },
  barTrack: {
    width: '100%',
    height: 8,
    background: 'rgba(255,255,255,0.07)',
    borderRadius: 99,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa)',
    borderRadius: 99,
    transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
    animation: 'cf-bar-pulse 2s ease-in-out infinite',
  },
  percent: {
    fontSize: 28,
    fontWeight: 800,
    color: '#c7d2fe',
    fontFamily: 'Inter, system-ui, sans-serif',
    letterSpacing: '-0.03em',
  },
  stepLabel: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    fontFamily: 'Inter, system-ui, sans-serif',
    margin: 0,
    lineHeight: 1.5,
  },
  errorBox: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    background: 'rgba(239, 68, 68, 0.10)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: 12,
    padding: '14px 16px',
    width: '100%',
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 13.5,
    margin: 0,
    lineHeight: 1.55,
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  footer: {
    padding: '0 24px 24px',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  btnPrimary: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: 10,
    color: '#fff',
    fontWeight: 600,
    fontSize: 14,
    padding: '10px 24px',
    cursor: 'pointer',
    fontFamily: 'Inter, system-ui, sans-serif',
    boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
  },
  btnSecondary: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 10,
    color: '#94a3b8',
    fontWeight: 600,
    fontSize: 14,
    padding: '10px 24px',
    cursor: 'pointer',
    fontFamily: 'Inter, system-ui, sans-serif',
    transition: 'background 0.15s, color 0.15s',
  },
};
