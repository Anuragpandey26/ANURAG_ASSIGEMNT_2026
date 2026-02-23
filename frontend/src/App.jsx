import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';

import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import DoctorsPage from './pages/DoctorsPage.jsx';
import TestsPage from './pages/TestsPage.jsx';
import PackagesPage from './pages/PackagesPage.jsx';
import PatientsPage from './pages/PatientsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected — wrapped in Layout (sidebar + topbar) */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout><DashboardPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/doctors" element={
            <ProtectedRoute>
              <Layout><DoctorsPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/tests" element={
            <ProtectedRoute>
              <Layout><TestsPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/packages" element={
            <ProtectedRoute>
              <Layout><PackagesPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/patients" element={
            <ProtectedRoute>
              <Layout><PatientsPage /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute>
              <Layout><ReportsPage /></Layout>
            </ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        theme="dark"
        toastStyle={{ background: '#1e293b', border: '1px solid #334155' }}
      />
    </AuthProvider>
  );
};

export default App;
