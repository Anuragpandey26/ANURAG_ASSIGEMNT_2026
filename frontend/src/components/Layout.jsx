import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/doctors': 'Doctor Management',
  '/tests': 'Test Management',
  '/packages': 'Package Management',
  '/patients': 'Patient Registration',
  '/reports': 'Test Reports',
  '/users': 'User Management',
};

const Layout = ({ children }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const title = PAGE_TITLES[pathname] || 'PathLab';
  const roleLower = user?.role?.toLowerCase();

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-right">
            <span className={`badge-role ${roleLower}`}>{user?.role}</span>
          </div>
        </header>
        <main className="page-body">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
