import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand-link">
          <span className="brand-mark">M</span>
          <span>MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!token && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}

          {token && role !== 'doctor' && (
            <>
              <Link to="/book" className="nav-link">
                Book Appointment
              </Link>
              <Link to="/my-appointments" className="nav-link">
                My Appointments
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link to="/doctor" className="nav-link">
              Doctor Panel
            </Link>
          )}

          {token && (
            <>
              <span className="nav-user-pill">
                {user?.name || 'User'} ({role})
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
