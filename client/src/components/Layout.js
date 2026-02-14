import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Layout.css';

function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            회원 관리 시스템
          </Link>
          <ul className="nav-menu">
            <li className="nav-item">
              <Link
                to="/"
                className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}
              >
                회원 목록
              </Link>
            </li>
            <li className="nav-item user-info">
              <span className="user-name">{user.name} ({user.role})</span>
            </li>
            <li className="nav-item">
              <button onClick={handleLogout} className="logout-button">
                로그아웃
              </button>
            </li>
          </ul>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default Layout;
