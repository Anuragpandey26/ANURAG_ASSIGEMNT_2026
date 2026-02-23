import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { packageApi, testApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiPercent } from 'react-icons/fi';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  description: z.string().optional(),
  basePrice: z.coerce.number().positive('Must be positive'),
  discount: z.coerce.number().min(0).max(100).default(0),
  testIds: z.array(z.string()).min(1, 'Select at least one test'),
});

const PackageForm = ({ pkg, allTests, onClose, onSaved }) => {
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: pkg ? {
      ...pkg,
      testIds: pkg.packageTests?.map(pt => pt.testId) || [],
    } : { discount: 0, testIds: [] },
  });

  const selectedIds = watch('testIds') || [];

  const toggleTest = (id) => {
    const current = selectedIds;
    const updated = current.includes(id) ? current.filter(t => t !== id) : [...current, id];
    setValue('testIds', updated, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    try {
      if (pkg) await packageApi.update(pkg.id, data);
      else await packageApi.create(data);
      toast.success(`Package ${pkg ? 'updated' : 'created'}`);
      onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const basePrice = parseFloat(watch('basePrice')) || 0;
  const discount = parseFloat(watch('discount')) || 0;
  const finalPrice = (basePrice * (1 - discount / 100)).toFixed(2);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '640px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{pkg ? 'Edit Package' : 'Create Package'}</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Package Name *</label>
              <input {...register('name')} className={`form-control ${errors.name ? 'error' : ''}`} placeholder="Full Body Checkup" />
              {errors.name && <p className="form-error">{errors.name.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea {...register('description')} className="form-control" rows={2} placeholder="Package description..." />
            </div>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label className="form-label">Base Price (₹) *</label>
                <input type="number" step="0.01" {...register('basePrice')} className={`form-control ${errors.basePrice ? 'error' : ''}`} placeholder="1500" />
                {errors.basePrice && <p className="form-error">{errors.basePrice.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Discount (%)</label>
                <input type="number" step="1" min="0" max="100" {...register('discount')} className="form-control" placeholder="10" />
              </div>
            </div>
            {basePrice > 0 && (
              <p style={{ fontSize: '0.85rem', color: 'var(--success)', marginBottom: '1rem' }}>
                Final Price: ₹{finalPrice}
              </p>
            )}
            <div className="form-group">
              <label className="form-label">Select Tests * ({selectedIds.length} selected)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto', padding: '0.5rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                {allTests.map(t => (
                  <button key={t.id} type="button"
                    onClick={() => toggleTest(t.id)}
                    style={{
                      padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', border: '1px solid',
                      borderColor: selectedIds.includes(t.id) ? 'var(--primary)' : 'var(--border)',
                      background: selectedIds.includes(t.id) ? 'rgba(99,102,241,0.2)' : 'transparent',
                      color: selectedIds.includes(t.id) ? 'var(--primary-light)' : 'var(--text-muted)',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}>
                    {t.name}
                  </button>
                ))}
              </div>
              {errors.testIds && <p className="form-error">{errors.testIds.message}</p>}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <span className="spinner" /> : pkg ? 'Update Package' : 'Create Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PackagesPage = () => {
  const [packages, setPackages] = useState([]);
  const [allTests, setAllTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [discountModal, setDiscountModal] = useState(null);
  const [discountValue, setDiscountValue] = useState('');
  const { isAdmin } = useAuth();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgs, tests] = await Promise.all([packageApi.getAll(), testApi.getAll()]);
      setPackages(pkgs.data.data);
      setAllTests(tests.data.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this package?')) return;
    try { await packageApi.delete(id); toast.success('Deleted'); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const applyDiscount = async () => {
    const d = parseFloat(discountValue);
    if (isNaN(d) || d < 0 || d > 100) { toast.error('Invalid discount (0-100)'); return; }
    try {
      await packageApi.applyDiscount(discountModal.id, d);
      toast.success('Discount applied');
      setDiscountModal(null);
      fetchData();
    } catch { toast.error('Error applying discount'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Packages</h1><p>Manage test packages and discounts</p></div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModal('create')}>
            <FiPlus /> Create Package
          </button>
        )}
      </div>
      <div className="card">
        {loading ? <div className="loading-overlay"><div className="spinner" /></div> :
          packages.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📦</div><h3>No packages yet</h3></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Name</th><th>Tests</th><th>Base Price</th><th>Discount</th><th>Final Price</th>{isAdmin && <th>Actions</th>}</tr></thead>
                <tbody>
                  {packages.map(pkg => (
                    <tr key={pkg.id}>
                      <td style={{ fontWeight: 500 }}>{pkg.name}</td>
                      <td><span className="badge badge-completed">{pkg.packageTests?.length || 0} tests</span></td>
                      <td>₹{pkg.basePrice}</td>
                      <td>{pkg.discount > 0 ? <span className="badge badge-low">{pkg.discount}% off</span> : '—'}</td>
                      <td style={{ fontWeight: 600, color: 'var(--success)' }}>₹{pkg.finalPrice}</td>
                      {isAdmin && (
                        <td><div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-sm btn-secondary btn-icon" title="Apply Discount" onClick={() => { setDiscountModal(pkg); setDiscountValue(String(pkg.discount)); }}><FiPercent /></button>
                          <button className="btn btn-sm btn-secondary btn-icon" onClick={() => setModal(pkg)}><FiEdit2 /></button>
                          <button className="btn btn-sm btn-danger btn-icon" onClick={() => handleDelete(pkg.id)}><FiTrash2 /></button>
                        </div></td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {modal && (
        <PackageForm pkg={modal === 'create' ? null : modal} allTests={allTests}
          onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchData(); }} />
      )}

      {discountModal && (
        <div className="modal-overlay" onClick={() => setDiscountModal(null)}>
          <div className="modal" style={{ maxWidth: '380px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Apply Discount</h2>
              <button className="modal-close" onClick={() => setDiscountModal(null)}><FiX /></button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Package: <strong style={{ color: 'var(--text)' }}>{discountModal.name}</strong></p>
              <div className="form-group">
                <label className="form-label">Discount Percentage (0-100)</label>
                <input type="number" className="form-control" value={discountValue} onChange={e => setDiscountValue(e.target.value)} min="0" max="100" placeholder="10" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDiscountModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={applyDiscount}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackagesPage;
