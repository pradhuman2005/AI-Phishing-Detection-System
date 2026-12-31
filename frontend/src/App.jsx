import React, { useState, useEffect, useCallback } from 'react';
import './styles/dashboard.css';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000';

const DEMO_STATS = {
  total_scanned_emails: 2,
  phishing_count: 1,
  suspicious_count: 0,
  safe_count: 1,
  average_risk_score: 48.5,
};

const DEMO_REPORTS = [
  {
    report_id: 'rep_001',
    email_id: '1a123dae29b122f6',
    subject: 'Urgent: Your Account Verification Is Required',
    sender: 'security@secure-paypal-login-alert.com',
    classification: 'Phishing',
    risk_score: 92,
    risk_level: 'Critical',
    scanned_at: '2026-10-23T22:30:00Z',
    indicators: {
      gemini_reasons: ['Urgent account suspension threat', 'Mismatched sender domain'],
      suspicious_urls: ['https://secure-paypal-login-alert.com/verify-account'],
      virustotal_malicious_urls: 7,
      virustotal_malicious_files: 0,
    },
    recommended_action: 'Quarantine email immediately and block sender domain.',
  },
];

function getRiskColor(score) {
  if (score >= 70) return 'var(--phishing)';
  if (score >= 35) return 'var(--suspicious)';
  return 'var(--safe)';
}

export default function App() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total_scanned_emails: 0,
    phishing_count: 0,
    suspicious_count: 0,
    safe_count: 0,
    average_risk_score: 0,
  });
  const [selectedReport, setSelectedReport] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiStatus, setApiStatus] = useState('connecting');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [statsRes, reportsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/stats`),
        fetch(`${API_BASE}/api/v1/reports`),
      ]);
      if (!statsRes.ok || !reportsRes.ok) {
        throw new Error('Backend returned non-OK status');
      }
      const [statsData, reportsData] = await Promise.all([statsRes.json(), reportsRes.json()]);
      setStats(statsData);
      setReports(Array.isArray(reportsData) ? reportsData : []);
      setApiStatus('live');
    } catch {
      setStats(DEMO_STATS);
      setReports(DEMO_REPORTS);
      setApiStatus('fallback');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    if (!selectedReport) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedReport(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedReport]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredReports = reports.filter((r) => {
    const matchesTab = filter === 'All' || r.classification.toLowerCase() === filter.toLowerCase();
    const matchesQuery =
      !normalizedQuery ||
      (r.subject || '').toLowerCase().includes(normalizedQuery) ||
      (r.sender || '').toLowerCase().includes(normalizedQuery) ||
      (r.report_id || '').toLowerCase().includes(normalizedQuery);
    return matchesTab && matchesQuery;
  });

  return (
    <div className="dashboard-container">
      <header className="dashboard-header header-row">
        <div>
          <h1>AI-Powered Phishing Detection &amp; Prevention System</h1>
          <p className="subtitle">Security Operations Center (SOC) Incident &amp; Analysis Dashboard</p>
        </div>
        <div className="header-actions">
          <span className={`status-pill status-${apiStatus}`}>
            {apiStatus === 'live'
              ? 'Live API Connected'
              : apiStatus === 'fallback'
                ? 'Offline Demo Preview'
                : 'Connecting...'}
          </span>
          <button className="refresh-btn" onClick={loadDashboardData} disabled={isRefreshing}>
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Analyzed</h3>
          <p className="stat-value">{stats.total_scanned_emails}</p>
        </div>
        <div className="stat-card phishing">
          <h3>Phishing Detected</h3>
          <p className="stat-value">{stats.phishing_count}</p>
        </div>
        <div className="stat-card suspicious">
          <h3>Suspicious</h3>
          <p className="stat-value">{stats.suspicious_count}</p>
        </div>
        <div className="stat-card safe">
          <h3>Safe Emails</h3>
          <p className="stat-value">{stats.safe_count}</p>
        </div>
        <div className="stat-card score">
          <h3>Avg Threat Score</h3>
          <p className="stat-value">{stats.average_risk_score} / 100</p>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="filter-bar">
          {['All', 'Phishing', 'Suspicious', 'Safe'].map((tab) => (
            <button
              key={tab}
              className={`filter-btn ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="search-input"
          placeholder="Search subject, sender, or report ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search threat reports"
        />
      </div>

      <div className="table-card">
        <div className="table-header-row">
          <h2>Live Email Threat Feed</h2>
          <span className="result-count">{filteredReports.length} record(s)</span>
        </div>
        <table className="threat-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Subject</th>
              <th>Sender</th>
              <th>Risk Score</th>
              <th>Timestamp</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  No email threat reports match your current filter.
                </td>
              </tr>
            ) : (
              filteredReports.map((rep) => (
                <tr key={rep.report_id}>
                  <td>
                    <span className={`badge badge-${rep.classification.toLowerCase()}`}>
                      {rep.classification}
                    </span>
                  </td>
                  <td className="subject-cell">{rep.subject}</td>
                  <td className="sender-cell">{rep.sender}</td>
                  <td>
                    <div className="risk-bar-container">
                      <span className="risk-num">{rep.risk_score}</span>
                      <div className="risk-bar-track">
                        <div
                          className="risk-bar"
                          style={{
                            width: `${Math.min(100, Math.max(0, rep.risk_score))}%`,
                            background: getRiskColor(rep.risk_score),
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>{new Date(rep.scanned_at).toLocaleString()}</td>
                  <td>
                    <button className="view-btn" onClick={() => setSelectedReport(rep)}>
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)} role="dialog" aria-modal="true">
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Threat Analysis Report: {selectedReport.report_id}</h2>
            <p><strong>Subject:</strong> {selectedReport.subject}</p>
            <p><strong>Sender:</strong> {selectedReport.sender}</p>
            <p>
              <strong>Verdict:</strong>{' '}
              <span className={`badge badge-${selectedReport.classification.toLowerCase()}`}>
                {selectedReport.classification} ({selectedReport.risk_score}/100)
              </span>
            </p>
            <p>
              <strong>VirusTotal Hits:</strong>{' '}
              {selectedReport.indicators?.virustotal_malicious_urls ?? 0} URL(s),{' '}
              {selectedReport.indicators?.virustotal_malicious_files ?? 0} file(s)
            </p>

            <h3>AI Detection Rationale</h3>
            <ul>
              {(selectedReport.indicators?.gemini_reasons || []).map((reason, i) => (
                <li key={i}>{reason}</li>
              ))}
            </ul>

            {selectedReport.indicators?.suspicious_urls?.length > 0 && (
              <>
                <h3>Extracted Malicious URLs</h3>
                <ul>
                  {selectedReport.indicators.suspicious_urls.map((u, i) => (
                    <li key={i}><code>{u}</code></li>
                  ))}
                </ul>
              </>
            )}

            <h3>Recommended Response Action</h3>
            <p className="recommendation-box">{selectedReport.recommended_action}</p>

            <button className="close-btn" onClick={() => setSelectedReport(null)}>
              Close (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
