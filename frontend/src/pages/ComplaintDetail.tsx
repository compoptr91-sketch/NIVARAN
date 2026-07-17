import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsApi } from '../APIs/complaints.api';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Clock, 
  User, 
  Shield, 
  Download, 
  Play, 
  Trash2, 
  MessageSquare,
  AlertTriangle,
  Send,
  UserCheck,
  CheckCircle2,
  ThumbsUp,
  FileText,
  RotateCcw,
  Plus,
  Activity
} from 'lucide-react';
import { adminApi } from '../APIs/admin.api';

interface Remark {
  id: number;
  userId: number;
  userName: string;
  userRole: string;
  text: string;
  createdAt: string;
}

interface ComplaintDetailState {
  id: number;
  userId: number;
  title: string;
  complainantName: string;
  complainantMobile: string;
  complainantAddress: string;
  incidentDate: string;
  incidentTime: string;
  district: string;
  policeStation: string;
  location: string;
  accusedName: string;
  accusedDescription: string;
  accusedContact: string;
  description: string;
  evidenceUrls: string[];
  ipcSections: string[];
  status: string;
  assignedTo: string | null;
  category: string;
  priority: string;
  sentimentScore: number;
  duplicateClusterId: number | null;
  remarks?: Remark[];
  departmentReport?: string | null;
  departmentFileUrls?: string[];
  resolvedAt?: string | null;
}

const ComplaintDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState<ComplaintDetailState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Operations state
  const [remarksInput, setRemarksInput] = useState('');
  const [submittingRemarks, setSubmittingRemarks] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newIpcTag, setNewIpcTag] = useState('');

  const departments = [
    'SHO', 
    'Circle Officer', 
    'Cyber Cell', 
    'Women Help Desk', 
    'Anti-Corruption Unit', 
    'District SSP Office'
  ];

  const fetchComplaintDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await complaintsApi.getComplaintById(parseInt(id, 10));
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(res.data.complaint);
      } else {
        setError(res.message || 'Failed to fetch details');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintDetails();
  }, [id]);

  // Update Status Action
  const handleUpdateStatus = async (newStatus: string) => {
    if (!complaint || !id) return;
    setError('');
    setSuccess('');
    setUpdatingStatus(true);
    try {
      const res = await complaintsApi.updateComplaint(parseInt(id, 10), { status: newStatus });
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(prev => prev ? { ...prev, status: res.data.complaint.status } : null);
        setSuccess(`Status updated to ${newStatus}`);
      } else {
        setError(res.message || 'Failed to update status');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Reassign Action
  const handleReassign = async (newAssignedTo: string) => {
    if (!complaint || !id) return;
    setError('');
    setSuccess('');
    try {
      const res = await complaintsApi.updateComplaint(parseInt(id, 10), { assignedTo: newAssignedTo, status: 'Assigned' });
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(prev => prev ? { ...prev, assignedTo: res.data.complaint.assignedTo, status: res.data.complaint.status } : null);
        setSuccess(`Reassigned case to ${newAssignedTo}`);
      } else {
        setError(res.message || 'Failed to reassign case');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to reassign case');
    }
  };

  const handleAdminResolve = async () => {
    if (!complaint || !id) return;
    if (!window.confirm('Approve this enquiry report and resolve the complaint?')) return;
    setError('');
    setUpdatingStatus(true);
    try {
      const res = await adminApi.resolveComplaint(parseInt(id, 10));
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(prev => prev ? { ...prev, status: res.data.complaint.status } : null);
        setSuccess('Complaint resolved successfully');
      } else {
        setError(res.message || 'Failed to resolve');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to resolve');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAdminReopen = async () => {
    if (!complaint || !id) return;
    if (!window.confirm('Reject this report and reopen the case?')) return;
    setError('');
    setUpdatingStatus(true);
    try {
      const res = await adminApi.reopenComplaint(parseInt(id, 10));
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(prev => prev ? { ...prev, status: res.data.complaint.status } : null);
        setSuccess('Complaint reopened successfully');
      } else {
        setError(res.message || 'Failed to reopen');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to reopen');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddIpcTag = async () => {
    if (!complaint || !id || !newIpcTag.trim()) return;
    const tag = newIpcTag.trim();
    if (complaint.ipcSections.includes(tag)) return;
    
    const newSections = [...complaint.ipcSections, tag];
    try {
      const res = await complaintsApi.updateComplaint(parseInt(id, 10), { ipcSections: newSections });
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(prev => prev ? { ...prev, ipcSections: res.data.complaint.ipcSections } : null);
        setNewIpcTag('');
      }
    } catch (err: any) {
      setError('Failed to add legal section');
    }
  };

  const handleRemoveIpcTag = async (tag: string) => {
    if (!complaint || !id) return;
    const newSections = complaint.ipcSections.filter(t => t !== tag);
    try {
      const res = await complaintsApi.updateComplaint(parseInt(id, 10), { ipcSections: newSections });
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(prev => prev ? { ...prev, ipcSections: res.data.complaint.ipcSections } : null);
      }
    } catch (err: any) {
      setError('Failed to remove legal section');
    }
  };

  // Post Remarks Action
  const handlePostRemarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarksInput.trim() || !id) return;
    setError('');
    setSuccess('');
    setSubmittingRemarks(true);
    try {
      const res = await complaintsApi.updateComplaint(parseInt(id, 10), { remark: remarksInput.trim() });
      if (res.status === 'success' && res.data?.complaint) {
        setComplaint(res.data.complaint);
        setRemarksInput('');
        setSuccess('Remarks logged successfully');
      } else {
        setError(res.message || 'Failed to save remarks');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to save remarks');
    } finally {
      setSubmittingRemarks(false);
    }
  };

  // Delete Action (Citizen draft or Admin)
  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to permanently delete this complaint?')) return;
    try {
      const res = await complaintsApi.deleteComplaint(parseInt(id, 10));
      if (res.status === 'success') {
        alert('Complaint deleted successfully.');
        navigate('/complaints');
      } else {
        setError(res.message || 'Deletion failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Deletion failed');
    }
  };

  const isImageFile = (url: string) => /\.(jpg|jpeg|png|webp)/i.test(url);
  const isAudioFile = (url: string) => /\.(mp3|wav)/i.test(url);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-10">
        <Clock className="w-8 h-8 animate-spin text-slate-400 mx-auto" />
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div className="flex-1 p-6 md:p-10 text-slate-800 dark:text-slate-200">
        <Link to="/complaints" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Queue
        </Link>
        <div className="p-4 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50">
          {error}
        </div>
      </div>
    );
  }

  if (!complaint) return null;

  // Render file previews
  const renderEvidence = (url: string, idx: number) => {
    const filename = url.substring(url.lastIndexOf('/') + 1);
    if (isImageFile(url)) {
      return (
        <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950 max-w-sm">
          <img src={url} alt={`Evidence #${idx}`} className="w-full h-48 object-cover" />
          <div className="p-2.5 flex items-center justify-between text-xs border-t border-slate-200 dark:border-slate-800">
            <span className="truncate max-w-[200px] font-mono">{filename}</span>
            <a href={url} target="_blank" rel="noreferrer" className="text-slate-600 dark:text-slate-350 hover:underline inline-flex items-center gap-1 font-bold">
              <Download className="w-3.5 h-3.5" /> View
            </a>
          </div>
        </div>
      );
    }

    if (isAudioFile(url)) {
      return (
        <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-950 max-w-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Play className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <span className="truncate max-w-[200px] font-mono">{filename}</span>
          </div>
          <audio src={url} controls className="w-full h-8" />
        </div>
      );
    }

    return (
      <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50 dark:bg-slate-950 flex items-center justify-between max-w-sm">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <FileText className="w-4 h-4 text-slate-400" />
          <span className="truncate max-w-[200px] font-mono">{filename}</span>
        </div>
        <a href={url} download target="_blank" rel="noreferrer" className="text-xs font-bold text-slate-600 dark:text-slate-350 hover:underline flex items-center gap-1">
          <Download className="w-3.5 h-3.5" /> Download
        </a>
      </div>
    );
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-6 md:p-10 transition-colors duration-300 min-h-screen text-slate-800 dark:text-slate-200">
      
      {/* Back button */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link to="/complaints" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
          <ArrowLeft className="w-4 h-4" /> Back to Queue
        </Link>
        
        {/* Delete button (Admin or Citizen if draft) */}
        {(user?.role === 'ADMIN' || (user?.role === 'USER' && complaint.status.toLowerCase() === 'draft')) && (
          <button 
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-3 py-1.5 rounded transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Delete Complaint
          </button>
        )}
      </div>

      {/* Header card info */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm text-slate-500">#{complaint.id}</span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{complaint.title}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-slate-300">
              {complaint.category}
            </span>
            <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-slate-300">
              {complaint.priority}
            </span>
            <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              {complaint.status}
            </span>
          </div>
        </div>

        {/* Assigned Officer Tag */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mt-2">
          <UserCheck className="w-4 h-4" />
          <span>Assigned Department: <strong className="text-slate-800 dark:text-slate-200">{complaint.assignedTo || 'Unassigned (Waiting smart route)'}</strong></span>
        </div>
      </div>

      {/* Operation Status Messages */}
      {error && (
        <div className="mb-6 p-4 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
          {success}
        </div>
      )}

      {/* Enquiry Report (If resolved) */}
      {complaint.departmentReport && (
        <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl p-6 shadow-sm mb-8">
          <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5" /> Official Enquiry Report
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap mb-4">
            {complaint.departmentReport}
          </p>
          {complaint.departmentFileUrls && complaint.departmentFileUrls.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {complaint.departmentFileUrls.map((url, idx) => (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Attachment {idx + 1}
                </a>
              ))}
            </div>
          )}
          {complaint.resolvedAt && (
            <div className="mt-4 pt-4 border-t border-emerald-200/50 dark:border-emerald-900/50 text-xs font-semibold text-emerald-600 dark:text-emerald-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Resolved on: {new Date(complaint.resolvedAt).toLocaleString()}
            </div>
          )}
          
          {user?.role === 'ADMIN' && complaint.status === 'Pending Admin Review' && (
            <div className="mt-4 flex gap-3">
              <button onClick={handleAdminResolve} disabled={updatingStatus} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50">
                <ThumbsUp className="w-4 h-4" /> Approve & Resolve
              </button>
              <button onClick={handleAdminReopen} disabled={updatingStatus} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50">
                <RotateCcw className="w-4 h-4" /> Reject & Reopen
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Grid details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Complaint info card) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Complainant details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <User className="w-4 h-4" /> Complainant Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Full Name</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.complainantName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mobile Number</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.complainantMobile}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-slate-500">Address</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.complainantAddress}</p>
              </div>
            </div>
          </div>

          {/* Incident details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <MapPin className="w-4 h-4" /> Incident details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Date of Incident</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {complaint.incidentDate ? new Date(complaint.incidentDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Time of Incident</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {complaint.incidentTime || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">District</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.district}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Police Station</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.policeStation}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-slate-500">Precise Location Landmark</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.location}</p>
              </div>
            </div>
          </div>

          {/* Suspect info */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <AlertTriangle className="w-4 h-4" /> Suspect details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Suspect Name</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.accusedName || 'Unknown / Not specified'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Suspect Contact details</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{complaint.accusedContact || 'N/A'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-slate-500">Physical Description / Accused Details</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 whitespace-pre-wrap">{complaint.accusedDescription || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Complaint Description */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <FileText className="w-4 h-4" /> Detailed Complaint Description
            </h3>
            <p className="text-sm font-semibold leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
              {complaint.description}
            </p>
          </div>

          {/* Evidence Files Block */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <Shield className="w-4 h-4" /> Evidence / Attachments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {complaint.evidenceUrls && complaint.evidenceUrls.length > 0 ? (
                complaint.evidenceUrls.map((url, idx) => renderEvidence(url, idx))
              ) : (
                <span className="text-xs text-slate-500 italic">No evidence files uploaded for this grievance.</span>
              )}
            </div>
          </div>

        </div>

        {/* Right Column (Legal, Remarks, Officers workflow panel) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Legal Tags */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Legal Sections Recommendations</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {complaint.ipcSections && complaint.ipcSections.length > 0 ? (
                complaint.ipcSections.map(tag => (
                  <span key={tag} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                    {tag}
                    {user?.role !== 'USER' && (
                      <button type="button" onClick={() => handleRemoveIpcTag(tag)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none">
                        &times;
                      </button>
                    )}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">No legal tags assigned.</span>
              )}
            </div>
            
            {user?.role !== 'USER' && (
              <div className="flex gap-2 max-w-xs mt-3">
                <input
                  type="text"
                  value={newIpcTag}
                  onChange={(e) => setNewIpcTag(e.target.value)}
                  className="flex-1 p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  placeholder="e.g. BNS 303"
                />
                <button
                  type="button"
                  onClick={handleAddIpcTag}
                  className="px-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            )}
          </div>

          {/* Officers / Admin Operations panel */}
          {user?.role !== 'USER' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <Activity className="w-4 h-4" /> Police Operations
              </h3>

              {/* Status progression actions (Admin Only) */}
              {user?.role === 'ADMIN' && (
                <div className="space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Advance Case Status</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleAdminReopen}
                      disabled={updatingStatus}
                      className="flex-1 px-3 py-2 text-xs font-semibold bg-amber-50 dark:bg-amber-950/20 hover:bg-amber-100 text-amber-700 dark:text-amber-400 rounded-lg transition-colors border border-amber-200 dark:border-amber-900/50 cursor-pointer text-center flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reopen
                    </button>
                    <button
                      onClick={handleAdminResolve}
                      disabled={updatingStatus}
                      className="flex-1 px-3 py-2 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-400 rounded-lg transition-colors border border-emerald-200 dark:border-emerald-900/50 cursor-pointer text-center flex items-center justify-center gap-1.5"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> Resolve
                    </button>
                  </div>
                </div>
              )}

              {/* Admin smart reassignment */}
              {user?.role === 'ADMIN' && (
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Smart Reassign Jurisdiction</p>
                  <select
                    value={complaint.assignedTo || ''}
                    onChange={(e) => handleReassign(e.target.value)}
                    className="w-full p-2 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-semibold"
                  >
                    <option value="">Unassigned</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Remarks Logging Section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <MessageSquare className="w-4 h-4" /> Investigation Remarks
            </h3>

            {/* Remarks Log */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {complaint.remarks && complaint.remarks.length > 0 ? (
                complaint.remarks.map((rem) => (
                  <div key={rem.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-150 dark:border-slate-850">
                    <div className="flex items-center justify-between gap-2 text-[9px] font-bold text-slate-400 mb-1">
                      <span>{rem.userName} ({rem.userRole})</span>
                      <span>{new Date(rem.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold">{rem.text}</p>
                  </div>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">No investigation remarks logged.</span>
              )}
            </div>

            {/* Add remark form (Only for Officers or Admins) */}
            {user?.role !== 'USER' && (
              <form onSubmit={handlePostRemarks} className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <input
                  type="text"
                  value={remarksInput}
                  onChange={(e) => setRemarksInput(e.target.value)}
                  className="flex-1 p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  placeholder="Add investigation updates..."
                  required
                />
                <button
                  type="submit"
                  disabled={submittingRemarks || !remarksInput.trim()}
                  className="p-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950 rounded-lg flex items-center justify-center disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default ComplaintDetail;
