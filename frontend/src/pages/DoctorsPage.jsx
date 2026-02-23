import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { doctorApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX } from 'react-icons/fi';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  specialization: z.string().min(2, 'Specialization required'),
  phone: z.string().regex(/^\d{10}$/, '10-digit phone required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().optional(),
});

const DoctorForm = ({ doctor, onClose, onSaved }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: doctor || {},
  });

  const onSubmit = async (data) => {
    try {
      if (doctor) await doctorApi.update(doctor.id, data);
      else await doctorApi.create(data);
      toast.success(`Doctor ${doctor ? 'updated' : 'added'} successfully`);
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{doctor ? 'Edit Doctor' : 'Add Doctor'}</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input {...register('name')} className={`form-control ${errors.name ? 'error' : ''}`} placeholder="Dr. John Doe" />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Specialization *</label>
                <input {...register('specialization')} className={`form-control ${errors.specialization ? 'error' : ''}`} placeholder="Cardiologist" />
                {errors.specialization && <p className="form-error">{errors.specialization.message}</p>}
              </div>
            </div>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input {...register('phone')} className={`form-control ${errors.phone ? 'error' : ''}`} placeholder="9876543210" />
                {errors.phone && <p className="form-error">{errors.phone.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input {...register('email')} type="email" className={`form-control ${errors.email ? 'error' : ''}`} placeholder="doctor@hospital.com" />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input {...register('address')} className="form-control" placeholder="Clinic address" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <span className="spinner" /> : doctor ? 'Update Doctor' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'create' | doctor object
  const { isAdmin } = useAuth();

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await doctorApi.getAll(search);
      setDoctors(data.data);
    } catch { toast.error('Failed to load doctors'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete Dr. ${name}?`)) return;
    try {
      await doctorApi.delete(id);
      toast.success('Doctor deleted');
      fetchDoctors();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Doctors</h1><p>Manage referring physicians</p></div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModal('create')}>
            <FiPlus /> Add Doctor
          </button>
        )}
      </div>

      <div className="card">
        <div className="search-bar">
          <div className="search-input-wrap" style={{ flex: 1 }}>
            <FiSearch className="search-icon" />
            <input
              className="form-control"
              placeholder="Search doctors..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : doctors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👨‍⚕️</div>
            <h3>No doctors found</h3>
            <p>{isAdmin ? 'Click "Add Doctor" to get started.' : 'No doctors available.'}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Specialization</th>
                  <th>Phone</th>
                  <th>Email</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {doctors.map(doc => (
                  <tr key={doc.id}>
                    <td style={{ fontWeight: 500 }}>Dr. {doc.name}</td>
                    <td>{doc.specialization}</td>
                    <td>{doc.phone}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{doc.email || '—'}</td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-sm btn-secondary btn-icon" onClick={() => setModal(doc)} title="Edit">
                            <FiEdit2 />
                          </button>
                          <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(doc.id, doc.name)} title="Delete">
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <DoctorForm
          doctor={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetchDoctors(); }}
        />
      )}
    </div>
  );
};

export default DoctorsPage;
