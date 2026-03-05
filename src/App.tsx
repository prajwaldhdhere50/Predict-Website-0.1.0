import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, ShieldCheck, Globe, Calendar, Trash2, Search, Loader2, ExternalLink, History, BrainCircuit, Target, Info, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WebsiteReport {
  id: number;
  url: string;
  https_enabled: boolean;
  ssl_valid: boolean;
  domain_age: number;
  blacklist_status: boolean;
  trust_score: number;
  risk_level: string;
  confidence_score: number;
  ai_analysis_summary: string;
  created_at: string;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState<WebsiteReport[]>([]);
  const [currentReport, setCurrentReport] = useState<WebsiteReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      if (Array.isArray(data)) {
        setReports(data);
      }
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setCurrentReport(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();
      if (res.ok) {
        setCurrentReport(data);
        fetchReports();
        setUrl('');
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setReports(reports.filter(r => r.id !== id));
        if (currentReport?.id === id) setCurrentReport(null);
      }
    } catch (err) {
      console.error('Failed to delete report:', err);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'high': return 'text-rose-600 bg-rose-50 border-rose-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <BrainCircuit className="text-white w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">TrustScan AI</h1>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api-docs" target="_blank" className="text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest flex items-center gap-1 transition-colors">
              <FileText className="w-3 h-3" /> API Docs
            </a>
            <div className="h-4 w-[1px] bg-slate-200" />
            <div className="text-xs font-medium text-slate-400 uppercase tracking-widest">
              AI-Powered v2.0
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tight">
              Predict Website Safety with AI
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Our machine learning model analyzes technical security, reputation data, and domain history to classify risk levels with high confidence.
            </p>
          </motion.div>
        </section>

        {/* Search Form */}
        <div className="max-w-2xl mx-auto mb-16">
          <form onSubmit={handleAnalyze} className="relative group">
            <input
              type="text"
              placeholder="Enter website URL (e.g., google.com)"
              className="w-full h-16 pl-14 pr-32 bg-white border-2 border-slate-200 rounded-2xl text-lg focus:outline-none focus:border-indigo-500 transition-all shadow-sm group-hover:shadow-md"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
            <button
              type="submit"
              disabled={loading || !url}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 px-6 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze AI'}
            </button>
          </form>
          {error && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-rose-500 text-sm font-medium text-center"
            >
              {error}
            </motion.p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Results Area */}
          <div className="lg:col-span-3 space-y-8">
            <AnimatePresence mode="wait">
              {currentReport ? (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3">
                    {/* Score Card */}
                    <div className="p-8 text-center bg-slate-50 border-r border-slate-100 flex flex-col items-center justify-center">
                      <div className="relative mb-4">
                        <svg className="w-32 h-32 transform -rotate-90">
                          <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200" />
                          <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={364.4} strokeDashoffset={364.4 - (364.4 * currentReport.trust_score) / 100} className={`${getScoreColor(currentReport.trust_score)} transition-all duration-1000 ease-out`} />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className={`text-4xl font-black ${getScoreColor(currentReport.trust_score)}`}>
                            {currentReport.trust_score}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-slate-800">Trust Score</h3>
                      <div className={`mt-3 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${getRiskColor(currentReport.risk_level)}`}>
                        {currentReport.risk_level} Risk
                      </div>
                    </div>

                    {/* AI Analysis Summary */}
                    <div className="md:col-span-2 p-8">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <Globe className="text-slate-400 w-5 h-5" />
                          <span className="font-mono text-slate-600 break-all">{currentReport.url}</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">
                          <Target className="w-3 h-3" /> {currentReport.confidence_score}% Confidence
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 mb-6">
                        <div className="flex items-center gap-2 text-indigo-600 mb-2">
                          <BrainCircuit className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            {currentReport.ai_analysis_summary.includes('[DEMO MODE]') ? 'Heuristic Analysis (Demo)' : 'AI Analysis Summary'}
                          </span>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed italic">
                          "{currentReport.ai_analysis_summary}"
                        </p>
                        {currentReport.ai_analysis_summary.includes('[DEMO MODE]') && (
                          <div className="mt-3 p-2 bg-amber-50 border border-amber-100 rounded-lg flex items-center gap-2">
                            <Info className="w-3 h-3 text-amber-600" />
                            <p className="text-[10px] text-amber-700 font-medium">
                              Real AI analysis requires a Gemini API key in the Secrets panel.
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className={`mx-auto w-8 h-8 rounded-lg flex items-center justify-center mb-1 ${currentReport.https_enabled ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">HTTPS</p>
                        </div>
                        <div className="text-center">
                          <div className={`mx-auto w-8 h-8 rounded-lg flex items-center justify-center mb-1 ${currentReport.ssl_valid ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">SSL</p>
                        </div>
                        <div className="text-center">
                          <div className="mx-auto w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-1">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{currentReport.domain_age}Y Age</p>
                        </div>
                        <div className="text-center">
                          <div className={`mx-auto w-8 h-8 rounded-lg flex items-center justify-center mb-1 ${!currentReport.blacklist_status ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            <ShieldAlert className="w-5 h-5" />
                          </div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Blacklist</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <BrainCircuit className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-600">AI Analysis Engine Ready</h3>
                  <p className="text-sm mt-2">Enter a URL to perform a deep security audit</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar: History */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-slate-400" />
                  <h3 className="font-bold text-sm">Audit History</h3>
                </div>
                <span className="bg-white border border-slate-200 text-slate-500 text-[10px] font-black px-2 py-1 rounded-md">
                  {reports.length}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {reports.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">
                    <p className="text-xs">No audits performed yet</p>
                  </div>
                ) : (
                  reports.map((report) => (
                    <motion.div
                      layout
                      key={report.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all cursor-pointer group relative"
                      onClick={() => setCurrentReport(report)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-slate-800 truncate mb-1 uppercase tracking-tight">{new URL(report.url).hostname}</p>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-black ${getScoreColor(report.trust_score)}`}>
                              {report.trust_score}
                            </span>
                            <div className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase ${getRiskColor(report.risk_level)}`}>
                              {report.risk_level}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(report.id);
                          }}
                          className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-12 border-t border-slate-200 mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-slate-400 text-xs font-medium">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4" />
            <span>TrustScan AI © 2026. Powered by Gemini 3.0.</span>
          </div>
          <div className="flex items-center gap-6 uppercase tracking-widest">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
            <a href="/api-docs" className="hover:text-indigo-600 transition-colors">API</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

