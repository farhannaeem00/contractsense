import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Upload, FileText, X,
  ArrowRight, CheckCircle, AlertCircle,
  ChevronRight, Zap, Lock, File
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import usePageTitle from '../hooks/usePageTitle';

export default function UploadPage() {
  usePageTitle('Upload Contract');
  const [file, setFile]         = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef            = useRef(null);
  const navigate                = useNavigate();

  // ── Drag handlers ─────────────────────────────────────
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndSet(dropped);
  }, []);

  const validateAndSet = (f) => {
    const valid = ['application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'];
    if (!valid.includes(f.type) && !f.name.match(/\.(pdf|docx|doc)$/i)) {
      toast.error('Only PDF and DOCX files are supported');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error('File size must be under 10MB');
      return;
    }
    setFile(f);
  };

  const handleFileInput = (e) => {
    const f = e.target.files[0];
    if (f) validateAndSet(f);
  };

  const handleRemove = () => {
    setFile(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!file) return toast.error('Please select a file');

    setLoading(true);
    setProgress(0);

    // Fake progress animation
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 85) { clearInterval(interval); return prev; }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const formData = new FormData();
      formData.append('contract', file);

      const { data } = await api.post('/contracts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      clearInterval(interval);
      setProgress(100);

      setTimeout(() => {
        toast.success('Contract uploaded! Analyzing...');
        navigate(`/analysis/${data.contractId}`);
      }, 400);

    } catch (err) {
      clearInterval(interval);
      setProgress(0);
      toast.error(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const fileExt = file?.name?.split('.').pop()?.toUpperCase() || '';

  return (
    <div className="min-h-screen bg-[#0a0a0f]">

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full
                        bg-indigo-600/10 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full
                        bg-purple-600/10 blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl
                      border-b border-white/6">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-indigo-500
                              to-purple-600 opacity-70 blur-sm scale-110" />
              <div className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500
                              to-purple-600 flex items-center justify-center">
                <ShieldCheck size={13} className="text-white" />
              </div>
            </div>
            <span className="text-sm font-bold text-white hidden sm:block">
              Contract<span className="text-indigo-400">Sense</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link to="/dashboard"
              className="hover:text-slate-300 transition-colors">
              Dashboard
            </Link>
            <ChevronRight size={12} />
            <span className="text-slate-300">Upload</span>
          </div>
        </div>
      </nav>

      <div className="relative max-w-3xl mx-auto px-5 py-12">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                          bg-indigo-500/8 border border-indigo-500/15
                          text-indigo-400 text-xs font-medium mb-4">
            <Zap size={11} />
            AI analysis in under 30 seconds
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white
                         tracking-tight mb-3">
            Upload your contract
          </h1>
          <p className="text-slate-400 text-base max-w-md mx-auto">
            Drop any PDF or DOCX contract and our AI will instantly
            analyze every clause for risks.
          </p>
        </div>

        {/* Upload area */}
        <div className="mb-6">
          {!file ? (
            /* Drop zone */
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative rounded-2xl border-2 border-dashed cursor-pointer
                         p-16 text-center transition-all duration-300 overflow-hidden
                         ${dragging
                           ? 'border-indigo-500/60 bg-indigo-500/8 scale-[1.01]'
                           : 'border-white/10 bg-white/2 hover:border-indigo-500/30 hover:bg-white/3'
                         }`}>

              {/* Animated bg when dragging */}
              {dragging && (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5
                                to-purple-500/5 pointer-events-none" />
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileInput}
                className="hidden"
              />

              {/* Icon */}
              <div className={`w-16 h-16 mx-auto mb-5 rounded-2xl
                               flex items-center justify-center transition-all duration-300
                               ${dragging
                                 ? 'bg-indigo-500/20 border-indigo-500/30 scale-110'
                                 : 'bg-white/4 border border-white/8'
                               }`}>
                <Upload size={26}
                  className={`transition-colors duration-300 ${
                    dragging ? 'text-indigo-400' : 'text-slate-500'
                  }`} />
              </div>

              <div className="mb-2">
                <span className="text-base font-semibold text-white">
                  {dragging ? 'Release to upload' : 'Drop your contract here'}
                </span>
                {!dragging && (
                  <span className="text-slate-500 text-base"> or{' '}
                    <span className="text-indigo-400 hover:text-indigo-300 transition-colors">
                      browse files
                    </span>
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600">
                PDF or DOCX · Max 10MB
              </p>
            </div>

          ) : (
            /* File preview */
            <div className="relative rounded-2xl bg-[#0d0d18] border border-white/8 overflow-hidden">

              {/* Progress bar */}
              {loading && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/4">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500
                               transition-all duration-300"
                    style={{ width: `${Math.min(progress, 100)}%` }} />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center gap-4">

                  {/* File icon */}
                  <div className="relative w-14 h-16 shrink-0">
                    <div className="w-14 h-16 rounded-xl bg-indigo-500/10 border border-indigo-500/20
                                    flex flex-col items-center justify-center gap-1">
                      <File size={20} className="text-indigo-400" />
                      <span className="text-[9px] font-bold text-indigo-400/60 tracking-wider">
                        {fileExt}
                      </span>
                    </div>
                  </div>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate mb-1">
                      {file.name}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{formatSize(file.size)}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-700" />
                      <span className="capitalize">{fileExt} document</span>
                      {!loading && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-slate-700" />
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle size={10} />
                            Ready to analyze
                          </span>
                        </>
                      )}
                    </div>

                    {/* Progress text */}
                    {loading && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-indigo-400 font-medium">
                            {progress < 30 ? 'Uploading...'
                              : progress < 60 ? 'Processing...'
                              : progress < 90 ? 'Analyzing clauses...'
                              : 'Almost done...'}
                          </span>
                          <span className="text-xs text-slate-500">
                            {Math.round(Math.min(progress, 100))}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-white/4 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500
                                       rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(progress, 100)}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Remove */}
                  {!loading && (
                    <button onClick={handleRemove}
                      className="p-2 rounded-xl text-slate-600 hover:text-red-400
                                 hover:bg-red-400/8 transition-all duration-200 shrink-0">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Upload button */}
        {file && !loading && (
          <button onClick={handleUpload}
            className="group relative w-full py-4 rounded-2xl font-bold text-base
                       text-white overflow-hidden transition-all duration-300
                       hover:-translate-y-0.5 shadow-xl shadow-indigo-500/20">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600
                            group-hover:from-indigo-500 group-hover:to-purple-500
                            transition-all duration-300" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%)',
              }} />
            <span className="relative z-10 flex items-center justify-center gap-2.5">
              <Zap size={18} />
              Analyze with AI
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        )}

        {/* Loading state */}
        {loading && (
          <div className="w-full py-4 rounded-2xl font-bold text-base text-white
                          bg-gradient-to-r from-indigo-600/60 to-purple-600/60
                          flex items-center justify-center gap-3 cursor-not-allowed">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white
                            rounded-full animate-spin" />
            Analyzing your contract...
          </div>
        )}

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          {[
            {
              icon: <Zap size={16} className="text-indigo-400" />,
              title: 'Instant analysis',
              desc: 'Results in under 30 seconds',
              bg: 'bg-indigo-500/8 border-indigo-500/15',
            },
            {
              icon: <Lock size={16} className="text-emerald-400" />,
              title: 'Encrypted & secure',
              desc: 'AES-256 encryption in transit',
              bg: 'bg-emerald-500/8 border-emerald-500/15',
            },
            {
              icon: <CheckCircle size={16} className="text-purple-400" />,
              title: 'PDF & DOCX support',
              desc: 'All contract formats accepted',
              bg: 'bg-purple-500/8 border-purple-500/15',
            },
          ].map((item, i) => (
            <div key={i}
              className={`${item.bg} border rounded-2xl p-4 flex items-start gap-3`}>
              <div className="shrink-0 mt-0.5">{item.icon}</div>
              <div>
                <div className="text-xs font-semibold text-white mb-0.5">{item.title}</div>
                <div className="text-xs text-slate-500 leading-relaxed">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Supported formats */}
        <div className="flex items-center justify-center gap-6 mt-8">
          <span className="text-xs text-slate-600">Supported formats:</span>
          {['PDF', 'DOCX', 'DOC'].map(fmt => (
            <div key={fmt} className="flex items-center gap-1.5">
              <FileText size={12} className="text-slate-600" />
              <span className="text-xs text-slate-600 font-medium">{fmt}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}