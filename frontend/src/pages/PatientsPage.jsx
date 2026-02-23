import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { reportApi } from '../api/services.js';
import { FiPlus, FiSearch, FiX, FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  age: z.coerce.number().int().positive('Valid age required'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  phone: z.string().regex(/^\d{10}$/, '10-digit phone required'),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
});

const PatientForm = ({ onClose, onSaved }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      await reportApi.registerPatient(data);
      toast.success('Patient registered!');
      onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Register Patient</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input {...register('name')} className={`form-control ${errors.name ? 'error' : ''}`} placeholder="Patient Name" />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>
            <div className="form-grid form-grid-3">
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input type="number" {...register('age')} className={`form-control ${errors.age ? 'error' : ''}`} placeholder="35" />
                {errors.age && <p className="form-error">{errors.age.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select {...register('gender')} className={`form-control ${errors.gender ? 'error' : ''}`}>
                  <option value="">Select</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.gender && <p className="form-error">{errors.gender.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input {...register('phone')} className={`form-control ${errors.phone ? 'error' : ''}`} placeholder="9876543210" />
                {errors.phone && <p className="form-error">{errors.phone.message}</p>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" {...register('email')} className="form-control" placeholder="patient@email.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input {...register('address')} className="form-control" placeholder="Patient address" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <span className="spinner" /> : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await reportApi.getPatients(search);
      setPatients(data.data);
    } catch { toast.error('Failed to load patients'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  return (
    <div>
      <div className="page-header">
        <div><h1>Patients</h1><p>Register and manage patients</p></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><FiPlus /> Register Patient</button>
      </div>
      <div className="card">
        <div className="search-bar">
          <div className="search-input-wrap" style={{ flex: 1 }}>
            <FiSearch className="search-icon" />
            <input className="form-control" placeholder="Search by name or phone..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          </div>
        </div>
        {loading ? <div className="loading-overlay"><div className="spinner" /></div> :
          patients.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">👤</div><h3>No patients yet</h3></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Name</th><th>Age</th><th>Gender</th><th>Phone</th><th>Reports</th><th>Actions</th></tr></thead>
                <tbody>
                  {patients.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 500 }}>{p.name}</td>
                      <td>{p.age} yrs</td>
                      <td>{p.gender}</td>
                      <td>{p.phone}</td>
                      <td><span className="badge badge-completed">{p._count?.reports || 0}</span></td>
                      <td>
                        <Link to={`/reports?patient=${p.id}`} className="btn btn-sm btn-secondary btn-icon" title="View Reports"><FiEye /></Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {showForm && <PatientForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetchPatients(); }} />}
    </div>
  );
};

export default PatientsPage;
