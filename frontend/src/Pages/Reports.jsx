import { useState } from 'react';
import reportService from '../Services/reportService';
import { FileText, FileSpreadsheet, Download, AlertCircle, CheckCircle2 } from 'lucide-react';

const Reports = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingExcel, setLoadingExcel] = useState(false);
  const [error, setError] = useState('');

  const handlePdf = async () => {
    setLoadingPdf(true); setError('');
    try { await reportService.downloadPdf(year); }
    catch { setError('Failed to generate PDF. Make sure you have expenses for this year.'); }
    finally { setLoadingPdf(false); }
  };

  const handleExcel = async () => {
    setLoadingExcel(true); setError('');
    try { await reportService.downloadExcel(year); }
    catch { setError('Failed to generate Excel. Make sure you have expenses for this year.'); }
    finally { setLoadingExcel(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up">
        <h1 className="page-title">Reports</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>Download your financial summary as PDF or Excel</p>
      </div>

      {error && (
        <div className="cyber-error fade-in" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertCircle size={17} style={{ flexShrink: 0 }} />
          {error}
        </div>
      )}

      {/* Year Selector */}
      <div className="glass-card fade-in-up delay-1" style={{ padding: 24 }}>
        <label className="cyber-label">Report Year</label>
        <select value={year} onChange={e => setYear(Number(e.target.value))}
          className="cyber-input cyber-select" style={{ width: 200 }}>
          {[currentYear - 2, currentYear - 1, currentYear].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Download Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="fade-in-up delay-2">
        {/* PDF */}
        <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 0, borderTop: '2px solid #f43f5e' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18, marginBottom: 18,
            background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(244,63,94,0.15)',
          }}>
            <FileText size={30} color="#f43f5e" />
          </div>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px', fontSize: '1.1rem' }}>PDF Report</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24, maxWidth: 260, lineHeight: 1.6 }}>
            A formatted PDF with monthly summary, category breakdown, and full transaction list.
          </p>
          <button onClick={handlePdf} disabled={loadingPdf}
            className="cyber-btn"
            style={{
              background: 'linear-gradient(135deg,#e11d48,#f43f5e)', color: '#fff',
              boxShadow: '0 4px 15px rgba(244,63,94,0.35)', opacity: loadingPdf ? 0.7 : 1,
            }}>
            <Download size={16} style={{ animation: loadingPdf ? 'float 0.8s ease-in-out infinite' : 'none' }} />
            {loadingPdf ? 'Generating...' : `Download PDF (${year})`}
          </button>
        </div>

        {/* Excel */}
        <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 0, borderTop: '2px solid #10b981' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18, marginBottom: 18,
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(16,185,129,0.15)',
          }}>
            <FileSpreadsheet size={30} color="#10b981" />
          </div>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px', fontSize: '1.1rem' }}>Excel Report</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24, maxWidth: 260, lineHeight: 1.6 }}>
            A multi-sheet Excel workbook with monthly summary, category breakdown, and all transactions.
          </p>
          <button onClick={handleExcel} disabled={loadingExcel}
            className="cyber-btn"
            style={{
              background: 'linear-gradient(135deg,#059669,#10b981)', color: '#fff',
              boxShadow: '0 4px 15px rgba(16,185,129,0.35)', opacity: loadingExcel ? 0.7 : 1,
            }}>
            <Download size={16} style={{ animation: loadingExcel ? 'float 0.8s ease-in-out infinite' : 'none' }} />
            {loadingExcel ? 'Generating...' : `Download Excel (${year})`}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="glass-card fade-in-up delay-3" style={{
        padding: 24,
        background: 'rgba(0,212,255,0.04)',
        border: '1px solid rgba(0,212,255,0.12)',
      }}>
        <h4 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--cyan)', margin: '0 0 14px', fontSize: '0.9rem', letterSpacing: '0.04em' }}>
          WHAT'S INCLUDED IN REPORTS?
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            'Total spending summary for the selected year',
            'Month-by-month spending breakdown',
            'Category-wise expense analysis',
            'Complete transaction list with dates and currencies',
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={15} color="var(--cyan)" style={{ flexShrink: 0 }} />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reports;
