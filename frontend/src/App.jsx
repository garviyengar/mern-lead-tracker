import { useEffect, useState, useCallback } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/leads';

const SECTORS = ['Education', 'Healthcare', 'Startup / SMB', 'Other'];
const BUDGET_TIERS = ['₹4k–₹5k', '₹5k–₹10k', '₹10k–₹20k', '₹20k–₹30k', '₹30k+'];
const STATUSES = ['New', 'Contacted', 'Proposal Sent', 'Closed', 'Lost'];

const EMPTY_FORM = {
  name: '',
  businessName: '',
  contact: '',
  sector: 'Startup / SMB',
  budgetTier: '₹5k–₹10k',
  status: 'New',
  notes: '',
};

export default function App() {
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load leads from server.');
      const data = await res.json();
      setLeads(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not save lead.');

      setForm(EMPTY_FORM);
      setEditingId(null);
      fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (lead) => {
    setEditingId(lead._id);
    setForm({
      name: lead.name,
      businessName: lead.businessName,
      contact: lead.contact,
      sector: lead.sector,
      budgetTier: lead.budgetTier,
      status: lead.status,
      notes: lead.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (id, newStatus) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status.');
      fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    setError('');
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete lead.');
      fetchLeads();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalLeads = leads.length;
  const activeCount = leads.filter((l) =>
    ['New', 'Contacted', 'Proposal Sent'].includes(l.status)
  ).length;
  const closedCount = leads.filter((l) => l.status === 'Closed').length;

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Lead Tracker</h1>
          <p className="subtitle">Manage client inquiries, pipeline status, and follow-ups.</p>
        </div>
      </header>

      <section className="stats">
        <div className="stat-card">
          <span className="stat-label">Total Leads</span>
          <strong className="stat-value">{totalLeads}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Pipeline</span>
          <strong className="stat-value">{activeCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Closed Won</span>
          <strong className="stat-value">{closedCount}</strong>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <section className="card">
        <h2>{editingId ? 'Edit Lead' : 'Add New Lead'}</h2>
        <form onSubmit={handleSubmit} className="lead-form">
          <input
            name="name"
            placeholder="Contact Name *"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="businessName"
            placeholder="Business / Institute *"
            value={form.businessName}
            onChange={handleChange}
            required
          />
          <input
            name="contact"
            placeholder="Phone or Email *"
            value={form.contact}
            onChange={handleChange}
            required
          />
          <select name="sector" value={form.sector} onChange={handleChange}>
            {SECTORS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select name="budgetTier" value={form.budgetTier} onChange={handleChange}>
            {BUDGET_TIERS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <textarea
            name="notes"
            placeholder="Notes / next steps (optional)"
            value={form.notes}
            onChange={handleChange}
            rows={2}
            className="full-width"
          />
          <div className="form-actions full-width">
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Lead' : 'Add Lead'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search by name, business, or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="empty-state">Loading leads...</p>
        ) : leads.length === 0 ? (
          <p className="empty-state">No leads found. Add your first lead above.</p>
        ) : (
          <div className="lead-list">
            {leads.map((lead) => (
              <div key={lead._id} className="lead-item">
                <div className="lead-info">
                  <div className="lead-top">
                    <h3>{lead.businessName}</h3>
                    <span className="badge">{lead.sector}</span>
                    <span className="badge badge-budget">{lead.budgetTier}</span>
                  </div>
                  <p className="lead-meta">
                    {lead.name} • {lead.contact}
                  </p>
                  {lead.notes && <p className="lead-notes">{lead.notes}</p>}
                </div>
                <div className="lead-actions">
                  <select
                    value={lead.status}
                    onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                    className={`status-select status-${lead.status.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button className="btn-secondary" onClick={() => handleEdit(lead)}>
                    Edit
                  </button>
                  <button className="btn-danger" onClick={() => handleDelete(lead._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}