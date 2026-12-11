import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function LoginPage({ initialMessage = '', onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const isRegistering = mode === 'register';
    const payload = {
      email: formData.get('email'),
      password: formData.get('password'),
      ...(isRegistering ? { name: formData.get('name') } : {}),
    };

    try {
      const response = await fetch(`/api/auth/${isRegistering ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || `Sign in failed (HTTP ${response.status}).`);
      }
      if (!result.token || !result.user) {
        throw new Error('The authentication API returned an invalid response.');
      }

      onAuthenticated(result);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <main className="content checkout-page auth-page">
      <div className="checkout-heading">
        <span className="eyebrow">FreshCart account</span>
        <h1>{mode === 'login' ? 'Sign in' : 'Create your account'}</h1>
        <p>Sign in to place and manage your grocery orders.</p>
      </div>
      <section className="checkout-card auth-card" aria-labelledby="auth-form-heading">
        <h2 id="auth-form-heading">{mode === 'login' ? 'Welcome back' : 'Join FreshCart'}</h2>
        <form className="delivery-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label>
              Full name
              <input name="name" autoComplete="name" required />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'register' ? 8 : undefined}
              required
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="checkout-button" type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p className="auth-mode-toggle">
          {mode === 'login' ? 'New to FreshCart?' : 'Already have an account?'}
          {' '}
          <button
            className="text-button"
            type="button"
            onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
        {mode === 'login' && (
          <p className="auth-demo">
            Demo customer: customer@freshcart.dev / customer123
          </p>
        )}
      </section>
    </main>
  );
}

export default LoginPage;