import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsApi } from '../APIs/complaints.api';
import { 
  UploadCloud, 
  Sparkles, 
  FileText, 
  User, 
  MapPin, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Plus,
  Trash2
} from 'lucide-react';

interface ParsedComplaintState {
  // Complainant Information
  complainantName: string;
  complainantMobile: string;
  complainantAddress: string;

  // Incident Information
  incidentDate: string;
  incidentTime: string;
  district: string;
  policeStation: string;
  location: string;

  // Suspect Information
  accusedName: string;
  accusedDescription: string;
  accusedContact: string;

  // Complaint Information
  description: string;
  evidenceUrls: string[];
  ipcSections: string[];

  // AI Metadata
  title: string;
  category: string;
  categoryConfidence: number;
  priority: string;
  sentimentScore: number;
}

const defaultFormState: ParsedComplaintState = {
  complainantName: '',
  complainantMobile: '',
  complainantAddress: '',
  incidentDate: '',
  incidentTime: '',
  district: '',
  policeStation: '',
  location: '',
  accusedName: '',
  accusedDescription: '',
  accusedContact: '',
  description: '',
  evidenceUrls: [],
  ipcSections: [],
  title: '',
  category: 'Others',
  categoryConfidence: 1.0,
  priority: 'Medium',
  sentimentScore: 0.0
};

const Home: React.FC = () => {
  const { user, fetchMe } = useAuth();
  const navigate = useNavigate();

  // Intake states
  const [file, setFile] = useState<File | null>(null);
  const [descriptionInput, setDescriptionInput] = useState('');
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Structured Form States
  const [formData, setFormData] = useState<ParsedComplaintState>(defaultFormState);
  const [newIpcTag, setNewIpcTag] = useState('');

  // File Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Check if user is citizen (Home page is only for citizens to submit)
  // Also clear any stale localStorage drafts from previous sessions on mount
  useEffect(() => {
    if (user && user.role !== 'USER') {
      navigate('/complaints');
    }
    // Always clear stale draft data — form must start blank on every login
    localStorage.removeItem('nivaran_complaint_draft');
    localStorage.removeItem('nivaran_desc_input');
  }, [user, navigate]);

  // Handle file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/mpeg', 'audio/wav'];
      if (!allowed.includes(selectedFile.type)) {
        setError('Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, MP3, WAV');
        setFile(null);
        return;
      }
      setError('');
      setFile(selectedFile);
    }
  };

  // Perform AI Parsing
  const handleAiParse = async () => {
    setError('');
    setSuccess('');
    
    if (!file && !descriptionInput.trim()) {
      setError('Please provide a text description or upload a file (scanned app, image, audio) to parse.');
      return;
    }

    setParsing(true);
    try {
      let finalData = { ...defaultFormState, description: descriptionInput };

      if (file) {
        // Call /api/complaints/parse
        const parseRes = await complaintsApi.parseComplaint(file);
        if (parseRes.status === 'success' && parseRes.data?.draft) {
          const draft = parseRes.data.draft;
          finalData = {
            complainantName: draft.complainantName || '',
            complainantMobile: draft.complainantMobile || '',
            complainantAddress: draft.complainantAddress || '',
            incidentDate: draft.incidentDate ? draft.incidentDate.split('T')[0] : '',
            incidentTime: draft.incidentTime || '',
            district: draft.district || '',
            policeStation: draft.policeStation || '',
            location: draft.location || '',
            accusedName: draft.accusedName || '',
            accusedDescription: draft.accusedDescription || '',
            accusedContact: draft.accusedContact || '',
            description: draft.description || descriptionInput || '',
            evidenceUrls: parseRes.data.evidenceUrl ? [parseRes.data.evidenceUrl] : (draft.evidenceUrls || []),
            ipcSections: draft.ipcSections || [],
            title: draft.title || '',
            category: draft.category || 'Others',
            categoryConfidence: draft.categoryConfidence || 1.0,
            priority: draft.priority || 'Medium',
            sentimentScore: draft.sentimentScore || 0.0
          };
          setSuccess('AI parsed the file successfully! Review the fields below.');
        } else {
          throw new Error(parseRes.message || 'AI parsing failed');
        }
      } else {
        // Fallback or just copy description
        finalData.description = descriptionInput;
        // Basic offline simulation or prompt warning
        setSuccess('Draft prepared. Note: Uploading a file triggers full multi-modal GPT parsing.');
      }

      setFormData(finalData);
      await fetchMe(); // Refresh quotas
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'AI parsing failed');
    } finally {
      setParsing(false);
    }
  };



  // Submit Final Complaint
  const handleSubmitFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Field validation
    if (!formData.complainantName.trim()) return setError('Complainant Name is required.');
    if (!formData.complainantMobile.trim()) return setError('Complainant Mobile is required.');
    if (!formData.complainantAddress.trim()) return setError('Complainant Address is required.');
    if (!formData.incidentDate) return setError('Incident Date is required.');
    if (!formData.incidentTime) return setError('Incident Time is required.');
    if (!formData.district.trim()) return setError('District is required.');
    if (!formData.policeStation.trim()) return setError('Police Station is required.');
    if (!formData.location.trim()) return setError('Location is required.');
    if (!formData.description.trim()) return setError('Detailed Description is required.');

    setParsing(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim() || 'Theft Case' // default if empty
      };
      
      const submitRes = await complaintsApi.createComplaint(payload);
      if (submitRes.status === 'success') {
        setSuccess('Grievance registered successfully!');
        // Clear drafts
        localStorage.removeItem('nivaran_complaint_draft');
        localStorage.removeItem('nivaran_desc_input');
        setFormData(defaultFormState);
        setDescriptionInput('');
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        
        setTimeout(() => {
          navigate('/complaints');
        }, 1500);
      } else {
        setError(submitRes.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setParsing(false);
    }
  };

  const handleInputChange = (field: keyof ParsedComplaintState, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-6 md:p-10 transition-colors duration-300 min-h-screen text-slate-800 dark:text-slate-200">
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Register Grievance</h2>
          <p className="text-sm text-slate-500 mt-1">Upload your application and let AI extract the details, then review and submit</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 p-4 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50 flex items-center gap-2">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          {success}
        </div>
      )}

      {/* Intake Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left intake panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> AI Auto-Extraction
            </h3>

            {/* File Drag Box */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 rounded-lg p-6 text-center cursor-pointer transition-colors mb-4 group"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*,application/pdf,audio/*"
              />
              <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 mx-auto mb-2 transition-colors" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {file ? file.name : 'Upload Evidence / Application'}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">JPG, PNG, WEBP, PDF, MP3, WAV (Max 20MB)</p>
            </div>

            {/* Description Raw */}
            <div className="mb-4">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">General Description / Incident details</label>
              <textarea
                value={descriptionInput}
                onChange={(e) => setDescriptionInput(e.target.value)}
                rows={5}
                className="w-full p-3 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400 dark:focus:border-slate-700 transition-colors resize-none"
                placeholder="Type incident details, dates, suspects..."
              />
            </div>

            <button
              type="button"
              disabled={parsing}
              onClick={handleAiParse}
              className="w-full bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950 py-2.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {parsing ? 'Processing with GPT...' : 'Parse Evidence with AI'}
            </button>
          </div>
        </div>

        {/* Right form editor panel (Human-in-the-loop) */}
        <form onSubmit={handleSubmitFinal} className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
            
            {/* AI Generated Title */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">AI Generated Action Title (Max 12 Chars)</label>
              <input
                type="text"
                maxLength={12}
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full max-w-xs p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-bold"
                placeholder="e.g. Cyber Fraud"
              />
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* 1. Complainant Block */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <User className="w-4 h-4" /> Complainant Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={formData.complainantName}
                    onChange={(e) => handleInputChange('complainantName', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="Complainant name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Mobile Number</label>
                  <input
                    type="text"
                    value={formData.complainantMobile}
                    onChange={(e) => handleInputChange('complainantMobile', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="Contact number"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Address</label>
                  <textarea
                    value={formData.complainantAddress}
                    onChange={(e) => handleInputChange('complainantAddress', e.target.value)}
                    rows={2}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 resize-none"
                    placeholder="Full postal address"
                    required
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* 2. Incident Block */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Incident Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Date of Incident</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="date"
                      value={formData.incidentDate}
                      onChange={(e) => handleInputChange('incidentDate', e.target.value)}
                      className="w-full pl-11 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Time of Incident</label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="time"
                      value={formData.incidentTime}
                      onChange={(e) => handleInputChange('incidentTime', e.target.value)}
                      className="w-full pl-11 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">District</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => handleInputChange('district', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="e.g. Lucknow"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Police Station Jurisdiction</label>
                  <input
                    type="text"
                    value={formData.policeStation}
                    onChange={(e) => handleInputChange('policeStation', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="e.g. Hazratganj"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Precise Location Landmark</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="e.g. Near Sahara Plaza main road"
                    required
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* 3. Suspect Block */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Suspect Details (Optional)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Suspect Name</label>
                  <input
                    type="text"
                    value={formData.accusedName}
                    onChange={(e) => handleInputChange('accusedName', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="e.g. Unknown / Named"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Suspect Contact Details</label>
                  <input
                    type="text"
                    value={formData.accusedContact}
                    onChange={(e) => handleInputChange('accusedContact', e.target.value)}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    placeholder="Mobile / Social handle"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Physical Description / Accused Notes</label>
                  <textarea
                    value={formData.accusedDescription}
                    onChange={(e) => handleInputChange('accusedDescription', e.target.value)}
                    rows={2}
                    className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 resize-none"
                    placeholder="Height, build, clothing features..."
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* 4. Description and Details */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Final Grievance Description
              </h4>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Detailed Complaint Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  className="w-full p-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  placeholder="Review the full text copy here..."
                  required
                />
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* 5. Legal Sections (IPC / BNS) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Applicable Legal Sections
                </label>
                {formData.incidentDate && (
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    new Date(formData.incidentDate) >= new Date('2024-07-01')
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-900/50'
                      : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50'
                  }`}>
                    {new Date(formData.incidentDate) >= new Date('2024-07-01') ? '⚖ BNS (post 1 Jul 2024)' : '⚖ IPC (pre 1 Jul 2024)'}
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.ipcSections.map(tag => {
                  const isBNS = tag.toUpperCase().startsWith('BNS');
                  return (
                    <span key={tag} className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border ${
                      isBNS
                        ? 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-800'
                        : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                    }`}>
                      {tag}
                    </span>
                  );
                })}
                {formData.ipcSections.length === 0 && (
                  <span className="text-xs text-slate-400 italic">No legal sections assigned. AI will suggest after parsing.</span>
                )}
              </div>
            </div>


            {/* 6. AI Categorization Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">AI Predicted Category</label>
                <select
                  value={formData.category}
                  disabled
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full p-2 text-xs rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold cursor-not-allowed"
                >
                  {['Women Safety', 'Cyber Crime', 'Theft', 'Fraud', 'Traffic', 'Property Dispute', 'Missing Person', 'Corruption', 'Domestic Violence', 'Public Disturbance', 'Drug Related', 'Child Protection', 'Others'].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Priority Priority</label>
                <select
                  value={formData.priority}
                  disabled
                  onChange={(e) => handleInputChange('priority', e.target.value)}
                  className="w-full p-2 text-xs rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold cursor-not-allowed"
                >
                  {['Critical', 'High', 'Medium', 'Low'].map(pr => (
                    <option key={pr} value={pr}>{pr}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Tone Sentiment Score</label>
                <div className="p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded font-semibold flex items-center justify-between">
                  <span>{formData.sentimentScore.toFixed(2)}</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {formData.sentimentScore > 0.25 ? 'Positive' : formData.sentimentScore < -0.25 ? 'Urgent/Angry' : 'Neutral'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={parsing}
              className="w-full bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950 py-3.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              Register Final Grievance & Submit to Police
            </button>
            
          </div>
        </form>
      </div>

    </div>
  );
};

export default Home;
