import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/sign-in');
  };

  return (
    <header className="site-header">
      <nav className="site-nav">
        <Link to="/" className="site-brand">
          Student Council System
        </Link>

        {isAuthenticated ? (
          <div className="site-nav-actions">
            <span className="site-user-pill">
              {user?.name} ({user?.role})
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        ) : (
          <div className="site-nav-actions">
            <Link to="/sign-in" className="site-nav-link">Login</Link>
            <Link to="/sign-up" className="site-nav-link">Register</Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
