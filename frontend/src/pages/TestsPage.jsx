import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { testApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX } from 'react-icons/fi';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  unit: z.string().min(1, 'Unit required'),
  normalRangeMin: z.coerce.number({ required_error: 'Required' }),
  normalRangeMax: z.coerce.number({ required_error: 'Required' }),
  price: z.coerce.number().positive('Must be positive'),
  description: z.string().optional(),
});

const TestForm = ({ test, onClose, onSaved }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: test ? { ...test, normalRangeMin: test.normalRangeMin, normalRangeMax: test.normalRangeMax } : {},
  });

  const onSubmit = async (data) => {
    try {
      if (test) await testApi.update(test.id, data);
      else await testApi.create(data);
      toast.success(`Test ${test ? 'updated' : 'created'} successfully`);
      onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{test ? 'Edit Test' : 'Add Test'}</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Test Name *</label>
              <input {...register('name')} className={`form-control ${errors.name ? 'error' : ''}`} placeholder="Complete Blood Count" />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label className="form-label">Unit *</label>
                <input {...register('unit')} className={`form-control ${errors.unit ? 'error' : ''}`} placeholder="mg/dL" />
                {errors.unit && <p className="form-error">{errors.unit.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input type="number" step="0.01" {...register('price')} className={`form-control ${errors.price ? 'error' : ''}`} placeholder="250" />
                {errors.price && <p className="form-error">{errors.price.message}</p>}
              </div>
            </div>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label className="form-label">Normal Range Min *</label>
                <input type="number" step="0.01" {...register('normalRangeMin')} className={`form-control ${errors.normalRangeMin ? 'error' : ''}`} placeholder="70" />
                {errors.normalRangeMin && <p className="form-error">{errors.normalRangeMin.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Normal Range Max *</label>
                <input type="number" step="0.01" {...register('normalRangeMax')} className={`form-control ${errors.normalRangeMax ? 'error' : ''}`} placeholder="100" />
                {errors.normalRangeMax && <p className="form-error">{errors.normalRangeMax.message}</p>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea {...register('description')} className="form-control" placeholder="Optional description..." rows={2} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <span className="spinner" /> : test ? 'Update Test' : 'Add Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TestsPage = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const { isAdmin } = useAuth();

  const fetchTests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await testApi.getAll(search);
      setTests(data.data);
    } catch { toast.error('Failed to load tests'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchTests(); }, [fetchTests]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete test "${name}"?`)) return;
    try {
      await testApi.delete(id);
      toast.success('Test deleted');
      fetchTests();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Tests</h1><p>Manage pathology tests and normal ranges</p></div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModal('create')}>
            <FiPlus /> Add Test
          </button>
        )}
      </div>
      <div className="card">
        <div className="search-bar">
          <div className="search-input-wrap" style={{ flex: 1 }}>
            <FiSearch className="search-icon" />
            <input className="form-control" placeholder="Search tests..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          </div>
        </div>
        {loading ? <div className="loading-overlay"><div className="spinner" /></div> :
          tests.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">🧪</div><h3>No tests found</h3></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Name</th><th>Unit</th><th>Normal Range</th><th>Price</th>{isAdmin && <th>Actions</th>}</tr></thead>
                <tbody>
                  {tests.map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 500 }}>{t.name}</td>
                      <td>{t.unit}</td>
                      <td>{t.normalRangeMin} – {t.normalRangeMax}</td>
                      <td>₹{t.price}</td>
                      {isAdmin && (
                        <td><div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-sm btn-secondary btn-icon" onClick={() => setModal(t)}><FiEdit2 /></button>
                          <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(t.id, t.name)}><FiTrash2 /></button>
                        </div></td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
      {modal && <TestForm test={modal === 'create' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchTests(); }} />}
    </div>
  );
};

export default TestsPage;
