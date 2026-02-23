import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doctorApi, testApi, packageApi, reportApi } from '../api/services.js';
import { FiUsers, FiActivity, FiPackage, FiFileText, FiUser } from 'react-icons/fi';

const DashboardPage = () => {
  const [stats, setStats] = useState({ doctors: 0, tests: 0, packages: 0, reports: 0, patients: 0 });
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docs, tests, pkgs, reports, patients] = await Promise.all([
          doctorApi.getAll(),
          testApi.getAll(),
          packageApi.getAll(),
          reportApi.getReports(),
          reportApi.getPatients(),
        ]);
        setStats({
          doctors: docs.data.data.length,
          tests: tests.data.data.length,
          packages: pkgs.data.data.length,
          reports: reports.data.data.length,
          patients: patients.data.data.length,
        });
        setRecentReports(reports.data.data.slice(0, 6));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const STAT_CARDS = [
    { label: 'Total Doctors', value: stats.doctors, icon: <FiUsers />, cls: 'purple', link: '/doctors' },
    { label: 'Total Tests', value: stats.tests, icon: <FiActivity />, cls: 'blue', link: '/tests' },
    { label: 'Packages', value: stats.packages, icon: <FiPackage />, cls: 'green', link: '/packages' },
    { label: 'Patients', value: stats.patients, icon: <FiUser />, cls: 'orange', link: '/patients' },
    { label: 'Total Reports', value: stats.reports, icon: <FiFileText />, cls: 'purple', link: '/reports' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to PathLab — your pathology management hub</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-overlay"><div className="spinner" /></div>
      ) : (
        <>
          <div className="stats-grid">
            {STAT_CARDS.map((s) => (
              <Link to={s.link} key={s.label} style={{ textDecoration: 'none' }}>
                <div className="stat-card">
                  <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                  <div className="stat-info">
                    <div className="stat-value">{s.value}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Recent Reports</div>
              <Link to="/reports" className="btn btn-sm btn-secondary">View All</Link>
            </div>
            {recentReports.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <h3>No reports yet</h3>
                <p>Create a report from the Reports page.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentReports.map((r) => (
                      <tr key={r.id}>
                        <td>{r.patient?.name}</td>
                        <td>Dr. {r.doctor?.name}</td>
                        <td>
                          <span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span>
                        </td>
                        <td>{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
