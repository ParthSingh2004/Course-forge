import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Outfit', sans-serif;
    background-color: #FFE8D6; /* Light burnt orange/peach */
    margin: 0;
    padding: 24px;
    box-sizing: border-box;
  }

  .login-container {
    width: 100%;
    max-width: 400px;
    background-color: #E5E7EB;
    padding: 40px;
    border-radius: 20px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
    display: flex;
    flex-direction: column;
    align-items: stretch;
    animation: fadeIn 0.6s ease-out;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .login-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 32px;
    text-align: center;
  }

  .login-logo-box {
    width: 64px;
    height: 64px;
    background-color: #ffffff;
    border: 1px solid #EAE6E2;
    border-radius: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02);
    margin-bottom: 20px;
  }

  .login-logo-icon {
    color: #E36E2C; /* Dark Red */
    width: 28px;
    height: 28px;
  }

  .login-title {
    font-size: 28px;
    font-weight: 600;
    color: #1A1A1A;
    margin: 0 0 6px 0;
    letter-spacing: -0.02em;
  }

  .login-subtitle {
    font-size: 15px;
    color: #7A7875;
    margin: 0;
    font-weight: 400;
  }

  .login-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .login-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .login-label {
    font-size: 14px;
    color: #5A5855;
    font-weight: 500;
  }

  .login-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .login-input {
    width: 100%;
    height: 52px;
    padding: 0 16px;
    background-color: #ffffff; /* Plain white background */
    border: 1px solid #D1D5DB; /* Subtle border */
    border-radius: 12px;
    color: #1A1A1A;
    font-family: inherit;
    font-size: 16px;
    font-weight: 500;
    outline: none;
    transition: box-shadow 0.2s, border-color 0.2s;
    box-sizing: border-box;
  }

  .login-input::placeholder {
    color: #9CA3AF;
  }

  .login-input:focus {
    border-color: #E36E2C;
    box-shadow: 0 0 0 3px rgba(227, 110, 44, 0.15);
  }

  .login-input-pw {
    padding-right: 48px;
  }

  .login-eye-btn {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: #A09E9B;
    cursor: pointer;
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: color 0.15s;
  }

  .login-eye-btn:hover {
    color: #ffffff;
  }

  .login-forgot-wrap {
    display: flex;
    justify-content: flex-end;
    margin-top: -8px;
  }

  .login-forgot-link {
    font-size: 14px;
    font-weight: 600;
    color: #E36E2C;
    text-decoration: none;
    transition: color 0.15s;
  }

  .login-forgot-link:hover {
    text-decoration: underline;
  }

  .login-error {
    background-color: #FDF8F5;
    border: 1px solid #FDE8E8;
    color: #E36E2C;
    font-size: 14px;
    padding: 12px;
    border-radius: 10px;
    text-align: center;
    animation: shake 0.3s ease-out;
  }

  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    75% { transform: translateX(4px); }
  }

  .login-submit-btn, .login-secondary-btn {
    width: 100%;
    height: 52px;
    background-color: #E36E2C; /* Bright orange */
    border: none;
    border-radius: 12px;
    color: #ffffff;
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background-color 0.15s, transform 0.1s;
    box-sizing: border-box;
  }

  .login-submit-btn:hover:not(:disabled), .login-secondary-btn:hover {
    background-color: #D85E1B;
    transform: scale(0.99);
  }

  .login-submit-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .login-divider {
    display: flex;
    align-items: center;
    margin: 12px 0;
  }

  .login-divider-line {
    flex-grow: 1;
    height: 1px;
    background-color: #EAE6E2;
  }

  .login-divider-text {
    padding: 0 16px;
    font-size: 14px;
    color: #A09E9B;
  }

  .login-spinner {
    animation: loginSpin 0.75s linear infinite;
  }
  @keyframes loginSpin {
    to { transform: rotate(360deg); }
  }
`;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setError('');
    setSubmitting(true);

    try {
      await login(username.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <style>{styles}</style>

      <div className="login-container">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo-box">
            <Book className="login-logo-icon" />
          </div>
          <h1 className="login-title">Sign in</h1>
          <p className="login-subtitle">CourseForge Authoring Suite</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} autoComplete="on">
          <div className="login-field">
            <label className="login-label" htmlFor="cf-username">Username</label>
            <div className="login-input-wrap">
              <input
                id="cf-username"
                className="login-input"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={submitting}
                placeholder="Enter username"
                autoFocus
              />
            </div>
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor="cf-password">Password</label>
            <div className="login-input-wrap">
              <input
                id="cf-password"
                className="login-input login-input-pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                placeholder="Enter password"
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPw(!showPw)}
                tabIndex={-1}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="login-forgot-wrap">
            <a href="#forgot" className="login-forgot-link" onClick={(e) => e.preventDefault()}>
              Forgot password?
            </a>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="login-submit-btn"
            disabled={submitting || !username.trim() || !password}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="login-spinner" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
