import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, FileText, AlertTriangle,
  CheckCircle, AlertCircle, Clock,
  Download, ArrowLeft, ChevronRight,
  Zap, BarChart2, Calendar, TrendingUp,
  ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import usePageTitle from '../hooks/usePageTitle';

// ── Risk Ring ─────────────────────────────────────────
const RiskRing = ({ score }) => {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      let start = 0;
      const step = () => {
        start += 2;
        setAnimated(Math.min(start, score));
        if (start < score) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 400);
    return () => clearTimeout(timeout);
  }, [score]);

  const radius      = 54;
  const circumference = 2 * Math.PI * radius;
  const offset      = circumference - (animated / 100) * circumference;

  const color = score >= 70 ? '#ef4444' : score >= 40 ? '#f59e0b' : '#22c55e';
  const label = score >= 70 ? 'High Risk' : score >= 40 ? 'Medium Risk' : 'Low Risk';
  const glow  = score >= 70
    ? 'rgba(239,68,68,0.3)'
    : score >= 40
    ? 'rgba(245,158,11,0.3)'
    : 'rgba(34,197,94,0.3)';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        {/* Glow */}
        <div className="absolute inset-0 rounded-full blur-xl opacity-40"
          style={{ background: glow }} />

        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          {/* Track */}
          <circle cx="64" cy="64" r={radius}
            fill="none" stroke="rgba(255,255,255,0.05)"
            strokeWidth="8" strokeLinecap="round" />
          {/* Progress */}
          <circle cx="64" cy="64" r={radius}
            fill="none" stroke={color} strokeWidth="8"
            strokeLinecap="round" strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.05s linear', filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white leading-none">{animated}</span>
          <span className="text-xs text-slate-500 mt-0.5">/100</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 px-4 py-1.5 rounded-full
                      border text-xs font-semibold"
        style={{
          background: `${color}15`,
          borderColor: `${color}30`,
          color,
        }}>
        {score >= 70 ? <AlertTriangle size={11} /> : score >= 40 ? <AlertCircle size={11} /> : <CheckCircle size={11} />}
        {label}
      </div>
    </div>
  );
};

// ── Clause Card ───────────────────────────────────────
const ClauseCard = ({ clause, index }) => {
  const [expanded, setExpanded] = useState(false);

  const config = {
    high: {
      border: 'border-red-500/20',
      bg:     'bg-red-500/5',
      badge:  'bg-red-500/15 text-red-400 border-red-500/20',
      icon:   <AlertTriangle size={14} className="text-red-400" />,
      dot:    'bg-red-400',
      glow:   'rgba(239,68,68,0.05)',
    },
    medium: {
      border: 'border-amber-500/20',
      bg:     'bg-amber-500/5',
      badge:  'bg-amber-500/15 text-amber-400 border-amber-500/20',
      icon:   <AlertCircle size={14} className="text-amber-400" />,
      dot:    'bg-amber-400',
      glow:   'rgba(245,158,11,0.05)',
    },
    low: {
      border: 'border-emerald-500/20',
      bg:     'bg-emerald-500/5',
      badge:  'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
      icon:   <CheckCircle size={14} className="text-emerald-400" />,
      dot:    'bg-emerald-400',
      glow:   'rgba(34,197,94,0.05)',
    },
  };

  const risk = clause.risk >= 70 ? 'high' : clause.risk >= 40 ? 'medium' : 'low';
  const cfg  = config[risk];

  return (
    <div
      className={`group relative border ${cfg.border} rounded-2xl overflow-hidden
                  transition-all duration-200 cursor-pointer
                  hover:border-opacity-40`}
      style={{ background: cfg.glow }}
      onClick={() => setExpanded(!expanded)}>

      <div className="p-4 flex items-start gap-4">

        {/* Index */}
        <div className="shrink-0 w-7 h-7 rounded-lg bg-white/4 border border-white/6
                        flex items-center justify-center text-xs font-bold text-slate-500 mt-0.5">
          {index + 1}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold
                              px-2.5 py-1 rounded-lg border ${cfg.badge}`}>
              {cfg.icon}
              {clause.type || (risk === 'high' ? 'High Risk' : risk === 'medium' ? 'Warning' : 'Standard')}
            </span>
            {clause.risk !== undefined && (
              <span className="text-xs text-slate-600 font-medium">
                Risk: {clause.risk}/100
              </span>
            )}
          </div>
          <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
            {clause.text || clause.content || clause.description}
          </p>
        </div>

        {/* Expand icon */}
        <div className="shrink-0 text-slate-600 group-hover:text-slate-400
                        transition-colors mt-0.5">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* Expanded content */}
      {expanded && clause.explanation && (
        <div className="px-4 pb-4 pt-0">
          <div className="border-t border-white/5 pt-3 ml-11">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
              AI Analysis
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              {clause.explanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Deadline Card ─────────────────────────────────────
const DeadlineCard = ({ deadline }) => {
  const daysLeft = deadline.daysUntil;
  const urgent   = daysLeft !== null && daysLeft <= 30;
  const passed   = daysLeft !== null && daysLeft < 0;

  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200
      ${passed
        ? 'bg-red-500/5 border-red-500/20'
        : urgent
        ? 'bg-amber-500/5 border-amber-500/20'
        : 'bg-white/2 border-white/8'
      }`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0
        ${passed ? 'bg-red-500/15' : urgent ? 'bg-amber-500/15' : 'bg-indigo-500/15'}`}>
        <Calendar size={18} className={
          passed ? 'text-red-400' : urgent ? 'text-amber-400' : 'text-indigo-400'
        } />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white mb-0.5 truncate">
          {deadline.label || deadline.description}
        </p>
        <p className="text-xs text-slate-500">{deadline.date}</p>
      </div>
      {daysLeft !== null && (
        <div className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-xl
          ${passed
            ? 'bg-red-500/15 text-red-400'
            : urgent
            ? 'bg-amber-500/15 text-amber-400'
            : 'bg-emerald-500/15 text-emerald-400'
          }`}>
          {passed ? `${Math.abs(daysLeft)}d ago` : `${daysLeft}d left`}
        </div>
      )}
    </div>
  );
};

export default function Analysis() {
  usePageTitle('Analysis');
  const { id }          = useParams();
  const navigate        = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState('clauses');

  useEffect(() => {
    if (!id) return;
    fetchAnalysis();
  }, [id]);

  useEffect(() => {
    if (data?.status === 'analyzing') {
      const interval = setInterval(fetchAnalysis, 4000);
      return () => clearInterval(interval);
    }
  }, [data?.status]);

  const fetchAnalysis = async () => {
    try {
      const { data: res } = await api.get(`/contracts/${id}`);
      setData(res.data);
    } catch {
      toast.error('Failed to load analysis');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await api.get(`/contracts/${id}/report`, {
        responseType: 'blob'
      });
      const url  = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href  = url;
      link.setAttribute('download', `${data?.fileName || 'contract'}-report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch {
      toast.error('Download failed');
    } finally {
      setDownloading(false);
    }
  };

  // ── Loading ───────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500
                        rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Loading analysis...</p>
      </div>
    </div>
  );

  // ── Analyzing ─────────────────────────────────────────
  if (data?.status === 'analyzing') return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-2xl bg-indigo-500/15 border border-indigo-500/20
                          flex items-center justify-center">
            <Zap size={32} className="text-indigo-400" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">Analyzing your contract</h2>
        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
          Our AI is reading every clause, scoring risks,
          and extracting key information. This takes about 30 seconds.
        </p>
        <div className="bg-white/4 border border-white/8 rounded-2xl p-4 mb-6">
          <div className="flex flex-col gap-2.5">
            {[
              { label: 'Reading document', done: true },
              { label: 'Extracting clauses', done: true },
              { label: 'Scoring risk levels', done: false },
              { label: 'Generating report', done: false },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                {step.done ? (
                  <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                ) : (
                  <div className="w-3.5 h-3.5 border-2 border-indigo-500/40 border-t-indigo-400
                                  rounded-full animate-spin shrink-0" />
                )}
                <span className={`text-sm ${step.done ? 'text-slate-400 line-through' : 'text-white'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
        <button onClick={fetchAnalysis}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-white
                     transition-colors mx-auto">
          <RefreshCw size={14} />
          Check status
        </button>
      </div>
    </div>
  );

  const clauses   = data?.clauses   || [];
  const deadlines = data?.deadlines || [];
  const highRisk  = clauses.filter(c => c.risk >= 70);
  const medRisk   = clauses.filter(c => c.risk >= 40 && c.risk < 70);
  const lowRisk   = clauses.filter(c => c.risk < 40);

  const tabs = [
    { id: 'clauses',   label: 'Clauses',   count: clauses.length },
    { id: 'deadlines', label: 'Deadlines', count: deadlines.length },
    { id: 'summary',   label: 'Summary',   count: null },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]">

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full
                        bg-indigo-600/8 blur-[130px]" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full
                        bg-purple-600/8 blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/6">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <Link to="/dashboard"
              className="flex items-center gap-1.5 text-slate-500 hover:text-white
                         transition-colors text-sm">
              <ArrowLeft size={16} />
              <span className="hidden sm:block">Dashboard</span>
            </Link>
            <ChevronRight size={14} className="text-slate-700" />
            <span className="text-sm text-slate-300 truncate max-w-[200px]">
              {data?.fileName}
            </span>
          </div>

          <button onClick={handleDownload} disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                       text-white bg-gradient-to-r from-indigo-600 to-purple-600
                       hover:from-indigo-500 hover:to-purple-500 transition-all duration-200
                       disabled:opacity-60 shadow-lg shadow-indigo-500/20
                       hover:-translate-y-0.5">
            {downloading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <Download size={15} />
            )}
            {downloading ? 'Downloading...' : 'Download PDF'}
          </button>
        </div>
      </nav>

      <div className="relative max-w-6xl mx-auto px-5 py-8">

        {/* Top section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* Left: File info + Risk ring */}
          <div className="lg:col-span-1">
            <div className="bg-[#0d0d18] border border-white/8 rounded-2xl p-6
                            flex flex-col items-center text-center">

              {/* File icon */}
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20
                              flex items-center justify-center mb-4">
                <FileText size={24} className="text-indigo-400" />
              </div>

              <h2 className="text-base font-semibold text-white mb-1 truncate max-w-full px-2">
                {data?.fileName}
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                Analyzed {new Date(data?.createdAt).toLocaleDateString('en-US', {
                  month: 'long', day: 'numeric', year: 'numeric'
                })}
              </p>

              <RiskRing score={data?.riskScore || 0} />
            </div>
          </div>

          {/* Right: Quick stats */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              {
                label: 'Total Clauses',
                value: clauses.length,
                icon: <FileText size={18} />,
                color: 'from-indigo-500/15 to-indigo-600/5 border-indigo-500/15 text-indigo-400',
              },
              {
                label: 'High Risk',
                value: highRisk.length,
                icon: <AlertTriangle size={18} />,
                color: 'from-red-500/15 to-red-600/5 border-red-500/15 text-red-400',
              },
              {
                label: 'Medium Risk',
                value: medRisk.length,
                icon: <AlertCircle size={18} />,
                color: 'from-amber-500/15 to-amber-600/5 border-amber-500/15 text-amber-400',
              },
              {
                label: 'Low Risk',
                value: lowRisk.length,
                icon: <CheckCircle size={18} />,
                color: 'from-emerald-500/15 to-emerald-600/5 border-emerald-500/15 text-emerald-400',
              },
              {
                label: 'Deadlines',
                value: deadlines.length,
                icon: <Calendar size={18} />,
                color: 'from-violet-500/15 to-violet-600/5 border-violet-500/15 text-violet-400',
              },
              {
                label: 'Risk Score',
                value: `${data?.riskScore || 0}/100`,
                icon: <BarChart2 size={18} />,
                color: 'from-purple-500/15 to-purple-600/5 border-purple-500/15 text-purple-400',
              },
            ].map((stat, i) => (
              <div key={i}
                className={`bg-gradient-to-br ${stat.color.split(' ').slice(0, 2).join(' ')}
                            border ${stat.color.split(' ')[2]}
                            rounded-2xl p-4 hover:scale-[1.02] transition-transform duration-200`}>
                <div className={`mb-2 ${stat.color.split(' ')[3]}`}>{stat.icon}</div>
                <div className="text-2xl font-bold text-white mb-0.5">{stat.value}</div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Assessment */}
        {data?.aiAssessment && (
          <div className="relative bg-gradient-to-br from-indigo-500/8 to-purple-500/5
                          border border-indigo-500/15 rounded-2xl p-6 mb-6 overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full
                            bg-indigo-500/10 blur-2xl pointer-events-none" />
            <div className="relative flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/25
                              flex items-center justify-center shrink-0">
                <Zap size={16} className="text-indigo-400" />
              </div>
              <div>
                <div className="text-xs font-semibold text-indigo-400 uppercase
                                tracking-widest mb-2">
                  AI Assessment
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {data.aiAssessment}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white/3 border border-white/6
                        rounded-2xl p-1.5 mb-6 w-fit">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm
                          font-medium transition-all duration-200
                          ${activeTab === tab.id
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                            : 'text-slate-400 hover:text-white'
                          }`}>
              {tab.label}
              {tab.count !== null && (
                <span className={`text-xs px-1.5 py-0.5 rounded-md
                                  ${activeTab === tab.id
                                    ? 'bg-white/20 text-white'
                                    : 'bg-white/6 text-slate-500'
                                  }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'clauses' && (
          <div className="space-y-3">
            {clauses.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No clauses found in this contract.
              </div>
            ) : (
              clauses.map((clause, i) => (
                <ClauseCard key={i} clause={clause} index={i} />
              ))
            )}
          </div>
        )}

        {activeTab === 'deadlines' && (
          <div className="space-y-3">
            {deadlines.length === 0 ? (
              <div className="bg-[#0d0d18] border border-white/6 rounded-2xl p-12 text-center">
                <Calendar size={32} className="mx-auto text-slate-700 mb-3" />
                <p className="text-slate-500 text-sm">
                  No deadlines detected in this contract.
                </p>
              </div>
            ) : (
              deadlines.map((dl, i) => (
                <DeadlineCard key={i} deadline={dl} />
              ))
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="bg-[#0d0d18] border border-white/8 rounded-2xl p-6">
            {data?.summary ? (
              <>
                <div className="text-xs font-semibold text-slate-500 uppercase
                                tracking-widest mb-4">
                  Full Summary
                </div>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {data.summary}
                </p>
              </>
            ) : (
              <div className="text-center py-8">
                <TrendingUp size={28} className="mx-auto text-slate-700 mb-3" />
                <p className="text-slate-500 text-sm">Summary not available.</p>
              </div>
            )}

            {/* Recommendations */}
            {data?.recommendations?.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/6">
                <div className="text-xs font-semibold text-slate-500 uppercase
                                tracking-widest mb-4">
                  Recommendations
                </div>
                <div className="space-y-3">
                  {data.recommendations.map((rec, i) => (
                    <div key={i}
                      className="flex items-start gap-3 p-3 rounded-xl
                                 bg-indigo-500/5 border border-indigo-500/10">
                      <ChevronRight size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-300 leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}