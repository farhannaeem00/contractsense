import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Plus, FileText, Trash2,
  AlertTriangle, CheckCircle, AlertCircle,
  Clock, LogOut, Search, Menu, X,
  TrendingUp, BarChart2, Zap, ChevronRight,
  MoreHorizontal, Upload, RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import usePageTitle from '../hooks/usePageTitle';
import SkeletonCard from '../components/SkeletonCard';

// ── Risk Badge ────────────────────────────────────────
const RiskBadge = ({ score }) => {
  if (score === null || score === undefined) return null;

  if (score >= 70) return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                    bg-red-500/10 border border-red-500/20">
      <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
      <span className="text-xs font-semibold text-red-400">High · {score}</span>
    </div>
  );
  if (score >= 40) return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                    bg-amber-500/10 border border-amber-500/20">
      <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      <span className="text-xs font-semibold text-amber-400">Medium · {score}</span>
    </div>
  );
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                    bg-emerald-500/10 border border-emerald-500/20">
      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      <span className="text-xs font-semibold text-emerald-400">Low · {score}</span>
    </div>
  );
};

// ── Status Badge ──────────────────────────────────────
const StatusBadge = ({ status }) => {
  if (status === 'analyzing') return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                    bg-indigo-500/10 border border-indigo-500/20">
      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
      <span className="text-xs font-semibold text-indigo-400">Analyzing...</span>
    </div>
  );
  if (status === 'error') return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                    bg-red-500/10 border border-red-500/20">
      <AlertTriangle size={10} className="text-red-400" />
      <span className="text-xs font-semibold text-red-400">Error</span>
    </div>
  );
  return null;
};

// ── Format file size ──────────────────────────────────
const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ── Format date ───────────────────────────────────────
const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const now   = new Date();
  const diff  = Math.floor((now - date) / 1000);
  if (diff < 60)   return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function Dashboard() {
  usePageTitle('Dashboard');
  const { user, logout }          = useAuth();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [menuOpen, setMenuOpen]   = useState(false);
  const [sortBy, setSortBy]       = useState('newest');
  const navigate                  = useNavigate();

  useEffect(() => { fetchContracts(); }, []);

  useEffect(() => {
    const hasAnalyzing = contracts.some(c => c.status === 'analyzing');
    if (!hasAnalyzing) return;
    const interval = setInterval(fetchContracts, 5000);
    return () => clearInterval(interval);
  }, [contracts]);

  const fetchContracts = async () => {
    try {
      const { data } = await api.get('/contracts');
      setContracts(data.data);
    } catch {
      toast.error('Failed to load contracts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this contract?')) return;
    try {
      await api.delete(`/contracts/${id}`);
      setContracts(prev => prev.filter(c => c._id !== id));
      toast.success('Contract deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Signed out');
  };

  // ── Filter + Sort ─────────────────────────────────────
  const filtered = contracts
    .filter(c => c.fileName?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'risk-high') return (b.riskScore || 0) - (a.riskScore || 0);
      if (sortBy === 'risk-low') return (a.riskScore || 0) - (b.riskScore || 0);
      return 0;
    });

  // ── Stats ─────────────────────────────────────────────
  const total    = contracts.length;
  const analyzed = contracts.filter(c => c.status === 'done').length;
  const highRisk = contracts.filter(c => c.riskScore >= 70).length;
  const avgScore = analyzed
    ? Math.round(contracts.filter(c => c.status === 'done')
        .reduce((a, c) => a + (c.riskScore || 0), 0) / analyzed)
    : 0;

  const statCards = [
    {
      label:    'Total Contracts',
      value:    total,
      icon:     <FileText size={18} />,
      gradient: 'from-indigo-500/15 to-indigo-600/5',
      border:   'border-indigo-500/15',
      icon_bg:  'bg-indigo-500/15 text-indigo-400',
      trend:    null,
    },
    {
      label:    'Analyzed',
      value:    analyzed,
      icon:     <CheckCircle size={18} />,
      gradient: 'from-emerald-500/15 to-emerald-600/5',
      border:   'border-emerald-500/15',
      icon_bg:  'bg-emerald-500/15 text-emerald-400',
      trend:    analyzed > 0 ? `${Math.round((analyzed / total) * 100)}% complete` : null,
    },
    {
      label:    'High Risk',
      value:    highRisk,
      icon:     <AlertTriangle size={18} />,
      gradient: 'from-red-500/15 to-red-600/5',
      border:   'border-red-500/15',
      icon_bg:  'bg-red-500/15 text-red-400',
      trend:    highRisk > 0 ? 'Needs attention' : 'All clear',
    },
    {
      label:    'Avg Risk Score',
      value:    analyzed ? `${avgScore}` : '—',
      icon:     <BarChart2 size={18} />,
      gradient: 'from-violet-500/15 to-violet-600/5',
      border:   'border-violet-500/15',
      icon_bg:  'bg-violet-500/15 text-violet-400',
      trend:    analyzed > 0
        ? avgScore >= 70 ? 'High risk portfolio'
        : avgScore >= 40 ? 'Medium risk portfolio'
        : 'Low risk portfolio'
        : null,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl
                      border-b border-white/6">
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600
                              opacity-70 blur-sm scale-110 group-hover:opacity-100 transition-opacity" />
              <div className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600
                              flex items-center justify-center">
                <ShieldCheck size={13} className="text-white" />
              </div>
            </div>
            <span className="text-sm font-bold text-white tracking-tight hidden sm:block">
              Contract<span className="text-indigo-400">Sense</span>
            </span>
          </Link>

          {/* Center search */}
          <div className="hidden md:flex flex-1 max-w-sm mx-6">
            <div className="relative w-full">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2
                                           text-slate-600 pointer-events-none" />
              <input
                type="text" value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search contracts..."
                className="w-full pl-9 pr-4 py-2 rounded-xl text-sm text-white
                           placeholder-slate-600 bg-white/4 border border-white/8
                           focus:outline-none focus:border-indigo-500/50 focus:bg-white/6
                           transition-all duration-200"
              />
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">

            {/* Upload btn */}
            <Link to="/upload"
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl
                         text-sm font-semibold text-white
                         bg-gradient-to-r from-indigo-600 to-purple-600
                         hover:from-indigo-500 hover:to-purple-500
                         transition-all duration-200 shadow-lg shadow-indigo-500/20">
              <Plus size={15} />
              Upload
            </Link>

            {/* User menu */}
            <div className="flex items-center gap-2 pl-3 border-l border-white/8">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600
                              flex items-center justify-center text-white text-xs font-bold
                              shadow-lg shadow-indigo-500/20 shrink-0">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <span className="text-sm text-slate-300 hidden md:block font-medium">
                {user?.name?.split(' ')[0]}
              </span>
              <button onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400
                           hover:bg-red-400/8 transition-all duration-200 ml-1">
                <LogOut size={15} />
              </button>
            </div>

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:text-white
                         bg-white/4 border border-white/8 transition-colors">
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="sm:hidden border-t border-white/6 px-5 py-3 flex flex-col gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search contracts..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm text-white
                           placeholder-slate-600 bg-white/4 border border-white/8
                           focus:outline-none focus:border-indigo-500/50 transition-all" />
            </div>
            <Link to="/upload"
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl
                         text-sm font-semibold text-white
                         bg-gradient-to-r from-indigo-600 to-purple-600">
              <Plus size={15} /> Upload Contract
            </Link>
          </div>
        )}
      </nav>

      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-5 py-8">

        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400
                               bg-clip-text text-transparent">
                {user?.name?.split(' ')[0]}
              </span>
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {total === 0
                ? 'Upload your first contract to get started'
                : `You have ${total} contract${total === 1 ? '' : 's'} · ${highRisk} high risk`
              }
            </p>
          </div>
          <Link to="/upload"
            className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl
                       text-sm font-semibold text-white
                       bg-gradient-to-r from-indigo-600 to-purple-600
                       hover:from-indigo-500 hover:to-purple-500
                       transition-all duration-200 shadow-lg shadow-indigo-500/20
                       hover:-translate-y-0.5 group">
            <Upload size={15} />
            Upload Contract
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <div key={i}
              className={`relative bg-gradient-to-br ${stat.gradient}
                          border ${stat.border} rounded-2xl p-5
                          hover:scale-[1.02] transition-transform duration-200 cursor-default`}>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.icon_bg}`}>
                  {stat.icon}
                </div>
                {stat.trend && (
                  <span className="text-[10px] text-slate-500 font-medium">
                    {stat.trend}
                  </span>
                )}
              </div>
              <div className="text-3xl font-bold text-white mb-0.5">
                {stat.value}
              </div>
              <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Contract list header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">
            All Contracts
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="text-xs text-slate-400 bg-white/4 border border-white/8
                         rounded-lg px-3 py-1.5 focus:outline-none
                         focus:border-indigo-500/40 transition-colors cursor-pointer">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="risk-high">Highest risk</option>
              <option value="risk-low">Lowest risk</option>
            </select>
          </div>
        </div>

        {/* Contract List */}
        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </div>

        ) : contracts.length === 0 ? (
          /* Empty state */
          <div className="relative rounded-2xl border border-dashed border-white/10
                          bg-white/2 p-16 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/5
                            to-purple-900/5 pointer-events-none" />
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20
                              flex items-center justify-center mx-auto mb-5">
                <FileText size={28} className="text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                No contracts yet
              </h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6 leading-relaxed">
                Upload your first contract and get an instant AI risk analysis in under 30 seconds.
              </p>
              <Link to="/upload"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                           text-sm font-semibold text-white
                           bg-gradient-to-r from-indigo-600 to-purple-600
                           hover:from-indigo-500 hover:to-purple-500
                           transition-all duration-200 shadow-lg shadow-indigo-500/20
                           hover:-translate-y-0.5 group">
                <Plus size={16} />
                Upload your first contract
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

        ) : filtered.length === 0 ? (
          /* No search results */
          <div className="rounded-2xl border border-white/6 bg-white/2 p-12 text-center">
            <Search size={32} className="mx-auto text-slate-700 mb-3" />
            <p className="text-slate-400 text-sm">
              No contracts match{' '}
              <span className="text-white font-medium">"{search}"</span>
            </p>
            <button onClick={() => setSearch('')}
              className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
              Clear search
            </button>
          </div>

        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map(contract => (
              <div
                key={contract._id}
                onClick={() => contract.status === 'done' && navigate(`/analysis/${contract._id}`)}
                className={`group relative bg-[#0d0d18] border border-white/6
                           rounded-2xl p-4 sm:p-5 flex items-center gap-4
                           transition-all duration-200 overflow-hidden
                           ${contract.status === 'done'
                             ? 'hover:border-indigo-500/30 hover:bg-[#0f0f1f] cursor-pointer hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30'
                             : 'cursor-default'
                           }`}>

                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100
                                transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle at 30% 50%, rgba(99,102,241,0.04), transparent 60%)'
                  }} />

                {/* File icon */}
                <div className="relative w-11 h-11 rounded-xl
                                bg-indigo-500/10 border border-indigo-500/20
                                flex items-center justify-center shrink-0
                                group-hover:scale-105 transition-transform duration-200">
                  <FileText size={18} className="text-indigo-400" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-white text-sm truncate">
                      {contract.fileName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{formatDate(contract.createdAt)}</span>
                    {contract.fileSize && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-slate-700" />
                        <span>{formatSize(contract.fileSize)}</span>
                      </>
                    )}
                    {contract.status === 'done' && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-slate-700" />
                        <span className="text-emerald-500">Analysis complete</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-3 shrink-0">
                  {contract.status === 'done'
                    ? <RiskBadge score={contract.riskScore} />
                    : <StatusBadge status={contract.status} />
                  }

                  {contract.status === 'done' && (
                    <div className="hidden sm:flex items-center gap-1 text-xs text-slate-600
                                    group-hover:text-indigo-400 transition-colors duration-200">
                      View analysis
                      <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  )}

                  <button
                    onClick={(e) => handleDelete(contract._id, e)}
                    className="p-1.5 rounded-lg text-slate-700 hover:text-red-400
                               hover:bg-red-400/8 transition-all duration-200
                               opacity-0 group-hover:opacity-100">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer hint */}
        {filtered.length > 0 && (
          <p className="text-center text-xs text-slate-700 mt-8">
            Showing {filtered.length} of {total} contracts
          </p>
        )}
      </div>
    </div>
  );
}