import { useState } from 'react';
import reportService from '../Services/reportService';
import { FileText, FileSpreadsheet, Download, AlertCircle } from 'lucide-react';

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
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-500">Download your financial summary as PDF or Excel</p>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          <AlertCircle size={18} className="flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Year Selector */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <label className="block text-sm font-medium text-gray-700 mb-2">Report Year</label>
        <select value={year} onChange={e => setYear(Number(e.target.value))}
          className="px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm w-48">
          {[currentYear - 2, currentYear - 1, currentYear].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Download Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-4">
            <FileText size={32} className="text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">PDF Report</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-xs">
            A beautifully formatted PDF with monthly summary, category breakdown, and full transaction list.
          </p>
          <button onClick={handlePdf} disabled={loadingPdf}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-red-200">
            <Download size={18} className={loadingPdf ? 'animate-bounce' : ''} />
            {loadingPdf ? 'Generating...' : `Download PDF (${year})`}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mb-4">
            <FileSpreadsheet size={32} className="text-green-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Excel Report</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-xs">
            A multi-sheet Excel workbook with monthly summary, category breakdown, and all transactions.
          </p>
          <button onClick={handleExcel} disabled={loadingExcel}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-green-200">
            <Download size={18} className={loadingExcel ? 'animate-bounce' : ''} />
            {loadingExcel ? 'Generating...' : `Download Excel (${year})`}
          </button>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
        <h4 className="font-semibold text-indigo-800 mb-2">What's included in reports?</h4>
        <ul className="text-sm text-indigo-700 space-y-1">
          <li>✅ Total spending summary for the selected year</li>
          <li>✅ Month-by-month spending breakdown</li>
          <li>✅ Category-wise expense analysis</li>
          <li>✅ Complete transaction list with dates and currencies</li>
        </ul>
      </div>
    </div>
  );
};

export default Reports;
