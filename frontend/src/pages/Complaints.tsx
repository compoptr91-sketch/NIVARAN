import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintsApi } from '../APIs/complaints.api';
import { 
  Search, 
  Sparkles, 
  AlertTriangle, 
  Calendar, 
  MapPin, 
  ChevronRight, 
  Layers,
  Activity,
  FileCheck2,
  Clock
} from 'lucide-react';

interface ComplaintListItem {
  id: number;
  title: string;
  complainantName: string;
  incidentDate: string;
  district: string;
  policeStation: string;
  category: string;
  priority: string;
  status: string;
  duplicateClusterId: number | null;
}

const Complaints: React.FC = () => {
  const { user, fetchMe } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState<ComplaintListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiSearch, setAiSearch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await complaintsApi.listComplaints();
      if (res.status === 'success' && res.data?.complaints) {
        setComplaints(res.data.complaints);
      }
    } catch (err: any) {
      setError('Failed to load complaints list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!searchQuery.trim()) {
      fetchComplaints();
      return;
    }

    try {
      const res = await complaintsApi.searchComplaints(searchQuery.trim(), aiSearch);
      if (res.status === 'success') {
        const results = res.data?.results || res.data?.complaints || [];
        setComplaints(results);
        if (aiSearch) {
          await fetchMe(); // refresh searches_used quota
        }
      } else {
        setError(res.message || 'Search failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/50';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-900/50';
      case 'medium': return 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      default: return 'bg-slate-50 text-slate-600 border-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-850';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'draft': return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
      case 'submitted': return 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200';
      case 'ai processed': return 'bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-400';
      case 'assigned': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400';
      case 'under review': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400';
      case 'investigation': return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400';
      case 'resolved': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400';
      case 'closed': return 'bg-slate-300 text-slate-900 dark:bg-slate-700 dark:text-slate-300';
      default: return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-6 md:p-10 transition-colors duration-300 min-h-screen text-slate-800 dark:text-slate-200">
      
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {user?.role === 'USER' ? 'My Complaints' : 'Complaints Queue'}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {user?.role === 'USER' 
            ? 'Track the status and details of your submitted grievances' 
            : 'Manage and update active public grievances assigned for review'}
        </p>
      </div>

      {/* Search Bar Block */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400 dark:focus:border-slate-700 transition-colors"
              placeholder={aiSearch ? "Enter concept or semantic query (e.g. online payment scan)..." : "Search by keyword (title, description)..."}
            />
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            {/* AI Search Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={aiSearch}
                onChange={(e) => setAiSearch(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-slate-800 dark:peer-checked:bg-slate-350 relative"></div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 peer-checked:text-slate-800 dark:peer-checked:text-slate-200">
                <Sparkles className="w-3.5 h-3.5" /> AI Search
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950 rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Error / Alert */}
      {error && (
        <div className="mb-6 p-4 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50">
          {error}
        </div>
      )}

      {/* Table List */}
      {loading ? (
        <div className="text-center py-10">
          <Clock className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading complaints queue...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center shadow-sm">
          <ChevronRight className="w-8 h-8 text-slate-300 rotate-90 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Complaints Found</h4>
          <p className="text-xs text-slate-500 mt-1">There are no records in this queue matching your search parameters.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50/50 dark:bg-slate-950/20">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Title</th>
                  {user?.role !== 'USER' && <th className="px-6 py-4">Complainant</th>}
                  <th className="px-6 py-4">Incident Date</th>
                  <th className="px-6 py-4">Jurisdiction</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {complaints.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">#{item.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</span>
                        {item.duplicateClusterId && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50 flex items-center gap-0.5" title="Part of duplicate case cluster">
                            <Layers className="w-2.5 h-2.5" /> Dup
                          </span>
                        )}
                      </div>
                    </td>
                    {user?.role !== 'USER' && (
                      <td className="px-6 py-4 text-xs font-semibold text-slate-700 dark:text-slate-350">{item.complainantName}</td>
                    )}
                    <td className="px-6 py-4 text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                      <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.incidentDate ? new Date(item.incidentDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{item.policeStation}, {item.district}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getPriorityBadgeColor(item.priority)}`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusBadgeColor(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/complaints/${item.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 dark:text-slate-100 hover:underline"
                      >
                        Details
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default Complaints;
