import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiHome, FiUsers, FiActivity, FiPackage,
  FiFileText, FiLogOut, FiUser
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { label: 'Dashboard', icon: <FiHome />, to: '/' },
  { label: 'Doctors', icon: <FiUsers />, to: '/doctors' },
  { label: 'Tests', icon: <FiActivity />, to: '/tests' },
  { label: 'Packages', icon: <FiPackage />, to: '/packages' },
  { label: 'Patients', icon: <FiUser />, to: '/patients' },
  { label: 'Reports', icon: <FiFileText />, to: '/reports' },
];

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🔬</div>
        <div className="sidebar-logo-text">
          <strong>PathLab</strong>
          <span>Diagnostics Center</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="nav-section-label" style={{ marginTop: '1rem' }}>Admin</div>
            <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon"><FiUsers /></span>
              User Management
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-bottom">
        <div className="user-card">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <FiLogOut />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
