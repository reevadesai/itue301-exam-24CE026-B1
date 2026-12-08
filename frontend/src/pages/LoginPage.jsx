import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { loginUser, registerPatient } from '../services/api';

function LoginPage() {
  const { token, role, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Redirect already-authenticated users to their home page
  useEffect(() => {
    if (token) {
      navigate(role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true });
    }
  }, [token, role, navigate]);

  function validateForm() {
    if (isRegisterMode && !name.trim()) {
      return 'Please enter your full name.';
    }
    if (!email.trim() || !email.includes('@')) {
      return 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (isRegisterMode && !/^\d{10}$/.test(phone.trim())) {
      return 'Please enter a valid 10-digit phone number.';
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (isRegisterMode) {
        await registerPatient({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
        setSuccessMessage('Registration successful! Please log in with your credentials.');
        setIsRegisterMode(false);
        setPassword('');
      } else {
        const result = await loginUser(email.trim(), password);
        login(result.user, result.token);
        navigate(result.user.role === 'doctor' ? '/doctor' : '/my-appointments', {
          replace: true,
        });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="page-header">
        <h1>{isRegisterMode ? 'Create Patient Account' : 'Welcome to MediSlot'}</h1>
        <p>
          {isRegisterMode
            ? 'Register as a patient to book and manage your clinic appointments.'
            : 'Sign in to book clinic visits, manage appointments, or access the Doctor Panel.'}
        </p>
      </div>

      <section className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number (10 digits)</label>
                <input
                  id="phone"
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? isRegisterMode
                ? 'Creating account...'
                : 'Signing in...'
              : isRegisterMode
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button
            type="button"
            className="btn-link-toggle"
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError('');
              setSuccessMessage('');
            }}
          >
            {isRegisterMode
              ? 'Already have an account? Login here'
              : 'New patient? Register here'}
          </button>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
