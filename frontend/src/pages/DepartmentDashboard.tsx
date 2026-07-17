import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsApi } from '../APIs/complaints.api';
import {
  Building2,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Calendar,
  MapPin,
  Send,
  Upload,
  X,
  Loader2,
  Activity,
  RefreshCw,
  Paperclip,
} from 'lucide-react';

interface ComplaintItem {
  id: number;
  title: string;
  complainantName: string;
  complainantMobile: string;
  incidentDate: string;
  district: string;
  policeStation: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  description: string;
  departmentReport: string | null;
  departmentFileUrls: string[];
  resolvedAt: string | null;
}

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'critical': return 'bg-red-100 text-red-800 border-red-200';
    case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'resolved': return 'bg-emerald-100 text-emerald-800';
    case 'closed': return 'bg-slate-200 text-slate-700';
    case 'investigation': return 'bg-blue-100 text-blue-800';
    case 'under review': return 'bg-amber-100 text-amber-800';
    default: return 'bg-indigo-100 text-indigo-800';
  }
};

const DepartmentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'resolved'>('pending');

  // Report submission state
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintItem | null>(null);
  const [reportText, setReportText] = useState('');
  const [reportFiles, setReportFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await complaintsApi.listComplaints();
      if (res.status === 'success' && res.data?.complaints) {
        setComplaints(res.data.complaints);
      }
    } catch (err: any) {
      setError('Failed to load complaints queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const pending = complaints.filter(c => !['Resolved', 'Closed'].includes(c.status));
  const resolved = complaints.filter(c => ['Resolved', 'Closed'].includes(c.status));
  const displayed = activeTab === 'pending' ? pending : resolved;

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setReportFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (idx: number) => {
    setReportFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateStatus = async (complaint: ComplaintItem, newStatus: string) => {
    setUpdatingStatus(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const res = await complaintsApi.updateComplaint(complaint.id, { status: newStatus });
      if (res.status === 'success') {
        setComplaints(prev => prev.map(c =>
          c.id === complaint.id ? { ...c, status: newStatus } : c
        ));
        if (selectedComplaint?.id === complaint.id) {
          setSelectedComplaint(prev => prev ? { ...prev, status: newStatus } : null);
        }
        setSubmitSuccess(`Status updated to "${newStatus}"`);
      }
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint || !reportText.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const res = await complaintsApi.submitReport(selectedComplaint.id, reportText.trim(), reportFiles);
      if (res.status === 'success') {
        setSubmitSuccess('Enquiry report submitted! Complaint marked as Resolved.');
        setReportText('');
        setReportFiles([]);
        await fetchComplaints();
        setSelectedComplaint(prev =>
          prev ? { ...prev, status: 'Resolved', departmentReport: reportText, resolvedAt: new Date().toISOString() } : null
        );
      } else {
        setSubmitError(res.message || 'Failed to submit report');
      }
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-200 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-700 text-white px-8 py-6 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-white/20 rounded-xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Department Dashboard</h1>
              <p className="text-sm text-amber-100">
                {user?.department || 'Department'} · {user?.name}
              </p>
            </div>
          </div>
          <button
            onClick={fetchComplaints}
            className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-5">
          {[
            { label: 'Total Assigned', value: complaints.length, icon: <FileText className="w-4 h-4" /> },
            { label: 'Pending', value: pending.length, icon: <Clock className="w-4 h-4" /> },
            { label: 'Resolved', value: resolved.length, icon: <CheckCircle2 className="w-4 h-4" /> },
          ].map(stat => (
            <div key={stat.label} className="bg-white/10 backdrop-blur rounded-xl p-3 border border-white/20">
              <div className="flex items-center gap-2 text-amber-100 mb-1">{stat.icon}<span className="text-xs font-semibold">{stat.label}</span></div>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex h-[calc(100vh-220px)]">
        {/* Left Panel — Complaint List */}
        <div className="w-96 border-r border-slate-200 dark:border-slate-800 flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {(['pending', 'resolved'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === tab
                    ? 'border-b-2 border-amber-500 text-amber-600'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {tab === 'pending' ? `Pending (${pending.length})` : `Resolved (${resolved.length})`}
              </button>
            ))}
          </div>

          {/* Complaint Items */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : error ? (
              <div className="p-4 text-xs text-rose-600 font-semibold">{error}</div>
            ) : displayed.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                <CheckCircle2 className="w-8 h-8 mb-2" />
                <p className="text-xs font-semibold">No {activeTab} complaints</p>
              </div>
            ) : (
              displayed.map(complaint => (
                <button
                  key={complaint.id}
                  onClick={() => {
                    setSelectedComplaint(complaint);
                    setSubmitSuccess('');
                    setSubmitError('');
                    setReportText('');
                    setReportFiles([]);
                  }}
                  className={`w-full text-left px-4 py-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                    selectedComplaint?.id === complaint.id ? 'bg-amber-50 dark:bg-amber-950/20 border-l-4 border-l-amber-500' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{complaint.title}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${getPriorityColor(complaint.priority)}`}>
                      {complaint.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1.5 truncate">{complaint.complainantName}</p>
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${getStatusColor(complaint.status)}`}>
                      {complaint.status}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                      <Calendar className="w-2.5 h-2.5" />
                      {new Date(complaint.incidentDate).toLocaleDateString()}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Panel — Detail + Report */}
        <div className="flex-1 overflow-y-auto p-6">
          {!selectedComplaint ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Building2 className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm font-semibold">Select a complaint to view details and submit report</p>
            </div>
          ) : (
            <div className="space-y-5 max-w-2xl">
              {/* Complaint Info */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">#{selectedComplaint.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusColor(selectedComplaint.status)}`}>
                        {selectedComplaint.status}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">{selectedComplaint.title}</h2>
                  </div>
                  <Link
                    to={`/complaints/${selectedComplaint.id}`}
                    className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700 shrink-0"
                  >
                    Full View <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Complainant', value: selectedComplaint.complainantName },
                    { label: 'Mobile', value: selectedComplaint.complainantMobile },
                    { label: 'District', value: selectedComplaint.district },
                    { label: 'Police Station', value: selectedComplaint.policeStation },
                    { label: 'Category', value: selectedComplaint.category },
                    { label: 'Priority', value: selectedComplaint.priority },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">{label}</p>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase mb-1">Description</p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">{selectedComplaint.description}</p>
                </div>
              </div>



              {/* Success/Error Messages */}
              {submitSuccess && (
                <div className="p-3 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 rounded-lg border border-emerald-200 dark:border-emerald-900/50">
                  {submitSuccess}
                </div>
              )}
              {submitError && (
                <div className="p-3 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 rounded-lg border border-rose-200 dark:border-rose-900/50">
                  {submitError}
                </div>
              )}

              {/* Existing Report (if resolved) */}
              {selectedComplaint.departmentReport && (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl p-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-4 h-4" /> Submitted Enquiry Report
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap mb-3">
                    {selectedComplaint.departmentReport}
                  </p>
                  {selectedComplaint.departmentFileUrls?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedComplaint.departmentFileUrls.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50"
                        >
                          <Paperclip className="w-3 h-3" />
                          Attachment {i + 1}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Enquiry Report Form */}
              {!['Resolved', 'Closed'].includes(selectedComplaint.status) && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <Send className="w-3.5 h-3.5" /> Submit Enquiry Report
                    <span className="ml-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-[10px] normal-case font-bold tracking-normal">
                      This will mark complaint as Resolved
                    </span>
                  </h3>
                  <form onSubmit={handleSubmitReport} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                        Enquiry Report / Investigation Summary <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="dept-report-text"
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                        rows={6}
                        className="w-full p-3 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                        placeholder="Describe the investigation findings, actions taken, and resolution details..."
                        required
                      />
                    </div>

                    {/* File Upload */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                        Supporting Documents (Optional)
                      </label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.pdf,.mp3,.wav,.doc,.docx"
                        onChange={handleFileAdd}
                        className="hidden"
                        id="dept-report-files"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-500 hover:border-amber-400 hover:text-amber-600 transition-colors w-full justify-center cursor-pointer"
                      >
                        <Upload className="w-4 h-4" /> Click to attach files (PDF, Images, Audio, Word)
                      </button>
                      {reportFiles.length > 0 && (
                        <div className="mt-2 space-y-1.5">
                          {reportFiles.map((f, i) => (
                            <div key={i} className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                              <span className="text-xs font-mono text-slate-600 dark:text-slate-400 truncate">{f.name}</span>
                              <button type="button" onClick={() => removeFile(i)} className="text-rose-400 hover:text-rose-600 ml-2 cursor-pointer">
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !reportText.trim()}
                      id="dept-submit-report"
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-white py-3 rounded-lg text-sm font-bold transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Submitting Report...</>
                      ) : (
                        <><CheckCircle2 className="w-4 h-4" /> Submit Enquiry Report & Resolve</>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepartmentDashboard;
