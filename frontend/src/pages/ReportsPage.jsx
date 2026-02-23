import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { reportApi, doctorApi, testApi, packageApi } from '../api/services.js';
import { FiPlus, FiX, FiDownload, FiMail, FiClipboard, FiSearch } from 'react-icons/fi';

// ── Create Report Modal ──────────────────────────────────────────────────────
// ── Create/Edit Report Modal ──────────────────────────────────────────────────
const CreateReportModal = ({ patients, doctors, tests, packages, onClose, onSaved, editData = null }) => {
  const [form, setForm] = useState({
    patientId: editData?.patientId || '',
    doctorId: editData?.doctorId || '',
    packageId: editData?.packageId || '',
    testIds: editData?.reportItems?.map(ri => ri.testId) || [],
    notes: editData?.notes || '',
    results: editData?.reportItems?.map(ri => ({ testId: ri.testId, result: ri.result ?? '' })) || []
  });
  const [showResults, setShowResults] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Sync results array whenever test selection or package changes
  useEffect(() => {
    let resolvedIds = [...form.testIds];
    if (form.packageId) {
      const pkg = packages.find(p => p.id === form.packageId);
      if (pkg) {
        const pkgTestIds = pkg.packageTests?.map(pt => pt.testId) || [];
        resolvedIds = [...new Set([...resolvedIds, ...pkgTestIds])];
      }
    }

    setForm(prev => {
      const newResults = resolvedIds.map(tid => {
        const existing = prev.results.find(r => r.testId === tid);
        return existing || { testId: tid, result: '' };
      });
      // Only update if the selection actually changed to avoid infinite loops
      if (JSON.stringify(newResults.map(r => r.testId).sort()) === JSON.stringify(prev.results.map(r => r.testId).sort())) {
        return prev;
      }
      return { ...prev, results: newResults };
    });
  }, [form.testIds, form.packageId, packages]);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const toggleTest = (id) => {
    setForm(prev => {
      const ids = prev.testIds;
      const newIds = ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id];
      return { ...prev, testIds: newIds };
    });
  };

  const updateResult = (testId, val) => {
    setForm(prev => ({
      ...prev,
      results: prev.results.map(r => r.testId === testId ? { ...r, result: val } : r)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patientId || !form.doctorId) { toast.error('Patient and Doctor are required'); return; }
    if (!form.packageId && form.testIds.length === 0) { toast.error('Select a package or at least one test'); return; }
    
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        results: form.results.filter(r => r.result !== '').map(r => ({ testId: r.testId, result: parseFloat(r.result) }))
      };

      if (editData) {
        await reportApi.updateReport(editData.id, payload);
        toast.success('Report updated successfully!');
      } else {
        await reportApi.createReport(payload);
        toast.success('Report created with barcode!');
      }
      onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  // Get test names for results entry
  const selectedTests = tests.filter(t => form.testIds.includes(t.id));
  // If package is selected, add tests from package to selected list for results entry
  if (form.packageId) {
    const pkg = packages.find(p => p.id === form.packageId);
    if (pkg) {
      pkg.packageTests?.forEach(pt => {
        if (!selectedTests.find(t => t.id === pt.testId)) {
          const test = tests.find(t => t.id === pt.testId);
          if (test) selectedTests.push(test);
        }
      });
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '750px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{editData ? 'Edit Report' : 'Create Report'}</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label className="form-label">Patient *</label>
                <select className="form-control" value={form.patientId} onChange={e => set('patientId', e.target.value)} disabled={!!editData}>
                  <option value="">Select Patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Referring Doctor *</label>
                <select className="form-control" value={form.doctorId} onChange={e => set('doctorId', e.target.value)}>
                  <option value="">Select Doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.name} — {d.specialization}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Package (Optional)</label>
              <select className="form-control" value={form.packageId} onChange={e => set('packageId', e.target.value)}>
                <option value="">No Package — Select Individual Tests</option>
                {packages.map(p => <option key={p.id} value={p.id}>{p.name} — ₹{p.finalPrice}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Additional Tests ({form.testIds.length} selected)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxHeight: '140px', overflowY: 'auto', padding: '0.65rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                {tests.map(t => (
                  <button key={t.id} type="button" onClick={() => toggleTest(t.id)}
                    className={`tag-btn ${form.testIds.includes(t.id) ? 'active' : ''}`}
                    style={{
                      padding: '0.25rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', border: '1px solid',
                      borderColor: form.testIds.includes(t.id) ? 'var(--primary)' : 'var(--border)',
                      background: form.testIds.includes(t.id) ? 'rgba(99,102,241,0.2)' : 'transparent',
                      color: form.testIds.includes(t.id) ? 'var(--primary-light)' : 'var(--text-dim)',
                      cursor: 'pointer',
                    }}>{t.name}</button>
                ))}
              </div>
            </div>

            <div style={{ margin: '1rem 0', padding: '0.75rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Enter Test Results Now? (Optional)</span>
                <button type="button" className={`btn btn-sm ${showResults ? 'btn-secondary' : 'btn-primary'}`} onClick={() => setShowResults(!showResults)}>
                  {showResults ? 'Hide Results' : 'Show Results Entry'}
                </button>
              </div>
              
              {showResults && (
                <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
                  {selectedTests.length === 0 ? <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center' }}>Select tests first</p> : 
                    selectedTests.map(t => (
                      <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 60px', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '4px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>{t.name}</span>
                        <input type="number" step="0.01" className="form-control" style={{ height: '30px', fontSize: '0.75rem' }} 
                          value={form.results.find(r => r.testId === t.id)?.result || ''} 
                          onChange={e => updateResult(t.id, e.target.value)} placeholder="Value" />
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{t.unit}</span>
                      </div>
                    ))
                  }
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-control" rows={2} placeholder="Optional clinical notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <span className="spinner" /> : editData ? 'Update Report' : 'Create Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Enter Results Modal ──────────────────────────────────────────────────────
const ResultsModal = ({ report, onClose, onSaved }) => {
  const [results, setResults] = useState(
    report.reportItems.map(ri => ({ testId: ri.testId, result: ri.result ?? '', name: ri.test.name, unit: ri.test.unit, min: ri.test.normalRangeMin, max: ri.test.normalRangeMax, currentStatus: ri.status }))
  );
  const [submitting, setSubmitting] = useState(false);

  const update = (testId, val) => {
    setResults(prev => prev.map(r => r.testId === testId ? { ...r, result: val } : r));
  };

  const getPreviewStatus = (val, min, max) => {
    const v = parseFloat(val);
    if (isNaN(v)) return null;
    if (v > max) return 'HIGH';
    if (v < min) return 'LOW';
    return 'NORMAL';
  };

  const handleSubmit = async () => {
    const payload = results.filter(r => r.result !== '').map(r => ({ testId: r.testId, result: parseFloat(r.result) }));
    if (payload.length === 0) { toast.error('Enter at least one result'); return; }
    setSubmitting(true);
    try {
      await reportApi.enterResults(report.id, payload);
      toast.success('Results saved and status calculated!');
      onSaved();
    } catch (err) { toast.error('Error saving results'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '700px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Enter Test Results — {report.patient.name}</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {results.map((r) => {
              const preview = getPreviewStatus(r.result, r.min, r.max);
              return (
                <div key={r.testId} style={{ display: 'grid', gridTemplateColumns: '1fr 140px 80px 70px', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{r.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Range: {r.min}–{r.max} {r.unit}</div>
                  </div>
                  <input type="number" step="0.01" className="form-control" value={r.result} onChange={e => update(r.testId, e.target.value)} placeholder="Result" />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{r.unit}</span>
                  <span className={`badge ${preview ? `badge-${preview.toLowerCase()}` : 'badge-pending'}`}>
                    {preview || (r.currentStatus || 'N/A')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-success" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <span className="spinner" /> : 'Save Results'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Email Modal ──────────────────────────────────────────────────────────────
const EmailModal = ({ reportId, defaultEmail, onClose }) => {
  const [email, setEmail] = useState(defaultEmail || '');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!email) { toast.error('Enter an email address'); return; }
    setSending(true);
    try {
      await reportApi.emailReport(reportId, email);
      toast.success('Report emailed successfully!');
      onClose();
    } catch { toast.error('Failed to send email — check SMTP config'); }
    finally { setSending(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '380px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Email Report</h2>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Recipient Email</label>
            <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} placeholder="patient@email.com" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={send} disabled={sending}>
            {sending ? <span className="spinner" /> : 'Send Email'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Reports Page ─────────────────────────────────────────────────────────────
const ReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [tests, setTests] = useState([]);
  const [packages, setPackages] = useState([]);
  const [modal, setModal] = useState(null); // 'create' | { type: 'edit'|'results'|'email', report }
  const [downloading, setDownloading] = useState(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await reportApi.getReports({ search });
      setReports(data.data);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  useEffect(() => {
    Promise.all([
      reportApi.getPatients(),
      doctorApi.getAll(),
      testApi.getAll(),
      packageApi.getAll(),
    ]).then(([p, d, t, pk]) => {
      setPatients(p.data.data);
      setDoctors(d.data.data);
      setTests(t.data.data);
      setPackages(pk.data.data);
    }).catch(() => {});
  }, []);

  const downloadPDF = async (reportId, patientName) => {
    setDownloading(reportId);
    try {
      const { data } = await reportApi.downloadPdf(reportId);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `report-${patientName}.pdf`; a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch { toast.error('Failed to download PDF'); }
    finally { setDownloading(null); }
  };

  const openResults = async (reportId) => {
    try {
      const { data } = await reportApi.getReportById(reportId);
      setModal({ type: 'results', report: data.data });
    } catch { toast.error('Failed to load report'); }
  };

  const openEdit = async (reportId) => {
    try {
      const { data } = await reportApi.getReportById(reportId);
      setModal({ type: 'edit', report: data.data });
    } catch { toast.error('Failed to load report'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Reports</h1><p>Manage test reports, enter results, and generate PDFs</p></div>
        <button className="btn btn-primary" onClick={() => setModal('create')}><FiPlus /> New Report</button>
      </div>

      <div className="card">
        <div className="search-bar">
          <div className="search-input-wrap" style={{ flex: 1 }}>
            <FiSearch className="search-icon" />
            <input className="form-control" placeholder="Search by patient name..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          </div>
        </div>

        {loading ? <div className="loading-overlay"><div className="spinner" /></div> :
          reports.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📋</div><h3>No reports found</h3><p>Click "New Report" to get started.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Patient</th><th>Doctor</th><th>Tests</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500 }}>{r.patient?.name}</td>
                      <td>Dr. {r.doctor?.name}</td>
                      <td><span className="badge badge-completed">{r._count?.reportItems || 0}</span></td>
                      <td><span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span></td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-sm btn-secondary btn-icon" title="Edit Report" onClick={() => openEdit(r.id)}>
                            <FiPlus style={{ transform: 'rotate(45deg)' }} />
                          </button>
                          <button className="btn btn-sm btn-secondary btn-icon" title="Enter Results" onClick={() => openResults(r.id)}>
                            <FiClipboard />
                          </button>
                          <button className="btn btn-sm btn-primary btn-icon" title="Download PDF" disabled={downloading === r.id} onClick={() => downloadPDF(r.id, r.patient?.name)}>
                            {downloading === r.id ? <span className="spinner" style={{ width: '14px', height: '14px' }} /> : <FiDownload />}
                          </button>
                          <button className="btn btn-sm btn-secondary btn-icon" title="Email Report" onClick={() => setModal({ type: 'email', report: r })}>
                            <FiMail />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {(modal === 'create' || modal?.type === 'edit') && (
        <CreateReportModal
          editData={modal?.type === 'edit' ? modal.report : null}
          patients={patients} doctors={doctors} tests={tests} packages={packages}
          onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchReports(); }}
        />
      )}
      {modal?.type === 'results' && (
        <ResultsModal report={modal.report} onClose={() => setModal(null)} onSaved={() => { setModal(null); fetchReports(); }} />
      )}
      {modal?.type === 'email' && (
        <EmailModal reportId={modal.report.id} defaultEmail={modal.report.patient?.email} onClose={() => setModal(null)} />
      )}
    </div>
  );
};

export default ReportsPage;
