import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminApi } from '../APIs/admin.api';
import { complaintsApi } from '../APIs/complaints.api';
import {
  BarChart2,
  Users,
  FileText,
  ShieldAlert,
  Loader2,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  XCircle,
  Eye,
  RefreshCw,
  Building2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface ComplaintItem {
  id: number;
  title: string;
  complainantName: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  createdAt: string;
}

interface AnalyticsData {
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  closedComplaints: number;
  criticalComplaints: number;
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
    case 'resolved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'closed': return 'bg-slate-200 text-slate-700 border-slate-300';
    case 'investigation': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'under review': return 'bg-amber-100 text-amber-800 border-amber-200';
    default: return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  }
};

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'analytics' | 'complaints' | 'users' | 'departments'>('analytics');
  
  // Data states
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null); // complaintId
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'analytics') {
        const res = await adminApi.getAnalytics();
        if (res.status === 'success') setAnalytics(res.data);
      } else if (activeTab === 'complaints') {
        const res = await adminApi.getAllComplaints();
        if (res.status === 'success') setComplaints(res.data.complaints);
      } else if (activeTab === 'users') {
        const res = await adminApi.getUsers(searchQuery);
        if (res.status === 'success') setUsers(res.data.users);
      } else if (activeTab === 'departments') {
        const res = await adminApi.getDepartments();
        if (res.status === 'success') setDepartments(res.data.departments);
      }
    } catch (err: any) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'users') {
      const delaySearch = setTimeout(() => {
        fetchData();
      }, 500);
      return () => clearTimeout(delaySearch);
    }
  }, [searchQuery]);

  const handleReopen = async (id: number) => {
    if (!window.confirm('Are you sure you want to reopen this complaint?')) return;
    setActionLoading(id);
    try {
      const res = await adminApi.reopenComplaint(id);
      if (res.status === 'success') {
        setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: 'Assigned' } : c));
      }
    } catch (err) {
      alert('Failed to reopen complaint');
    } finally {
      setActionLoading(null);
    }
  };

  const handleClose = async (id: number) => {
    if (!window.confirm('Are you sure you want to permanently close this complaint?')) return;
    setActionLoading(id);
    try {
      const res = await adminApi.closeComplaint(id);
      if (res.status === 'success') {
        setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: 'Closed' } : c));
      }
    } catch (err) {
      alert('Failed to close complaint');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRoleChange = async (userId: number, newRole: string, department?: string) => {
    try {
      const res = await adminApi.updateRole(userId, newRole, department);
      if (res.status === 'success') {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole, department: department || null } : u));
      }
    } catch (err) {
      alert('Failed to update role');
    }
  };

  const handleCreateDepartment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!name || !email || !password) return;

    try {
      const res = await adminApi.createDepartment(name, email, password);
      if (res.status === 'success') {
        setDepartments(prev => [res.data.department, ...prev]);
        (e.target as HTMLFormElement).reset();
        alert('Department account created successfully!');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create department');
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-200 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-700 to-indigo-800 text-white px-8 py-6 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-white/20 rounded-xl">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">System Administration</h1>
              <p className="text-sm text-purple-200">
                Logged in as {user?.name}
              </p>
            </div>
          </div>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Data
          </button>
        </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 inline-flex">
          {[
            { id: 'analytics', label: 'Analytics & Overview', icon: <BarChart2 className="w-4 h-4" /> },
            { id: 'complaints', label: 'All Complaints', icon: <FileText className="w-4 h-4" /> },
            { id: 'users', label: 'User Management', icon: <Users className="w-4 h-4" /> },
            { id: 'departments', label: 'Department Logins', icon: <Building2 className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-200">
            {error}
          </div>
        )}

        {/* Analytics View */}
        {activeTab === 'analytics' && (
          loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" /> :
          analytics ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Total Complaints', value: analytics.totalComplaints, color: 'blue' },
                { label: 'Open Complaints', value: analytics.openComplaints, color: 'amber' },
                { label: 'Resolved Complaints', value: analytics.resolvedComplaints, color: 'emerald' },
                { label: 'Critical Priority', value: analytics.criticalComplaints, color: 'rose' },
              ].map(stat => (
                <div key={stat.label} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{stat.label}</h3>
                  <p className={`text-4xl font-black text-${stat.color}-600 dark:text-${stat.color}-400`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          ) : null
        )}

        {/* Complaints View */}
        {activeTab === 'complaints' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            {loading ? (
              <div className="p-10 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-purple-600" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase font-bold text-slate-500 tracking-wider">
                    <tr>
                      <th className="px-6 py-4">ID / Title</th>
                      <th className="px-6 py-4">Complainant</th>
                      <th className="px-6 py-4">Department</th>
                      <th className="px-6 py-4">Priority & Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {complaints.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 dark:text-slate-100">#{c.id}</p>
                          <p className="text-xs text-slate-500">{c.title}</p>
                        </td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{c.complainantName}</td>
                        <td className="px-6 py-4">
                          {c.assignedTo ? (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md w-fit">
                              <Building2 className="w-3.5 h-3.5" />
                              {c.assignedTo}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-6 py-4 space-y-2">
                          <div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getPriorityColor(c.priority)}`}>
                              {c.priority}
                            </span>
                          </div>
                          <div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusColor(c.status)}`}>
                              {c.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/complaints/${c.id}`}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            
                            {(c.status === 'Resolved' || c.status === 'Closed') && (
                              <button
                                onClick={() => handleReopen(c.id)}
                                disabled={actionLoading === c.id}
                                className="p-1.5 text-amber-600 hover:bg-amber-50 rounded transition-colors cursor-pointer disabled:opacity-50"
                                title="Reopen Case"
                              >
                                {actionLoading === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                              </button>
                            )}

                            {c.status !== 'Closed' && (
                              <button
                                onClick={() => handleClose(c.id)}
                                disabled={actionLoading === c.id}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer disabled:opacity-50"
                                title="Close Case Permanently"
                              >
                                {actionLoading === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {complaints.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-semibold">
                          No complaints found in the system.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Users View */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold">Manage Users & Roles</h2>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-purple-500 w-64"
                />
              </div>
            </div>

            {loading ? (
              <div className="p-10 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-purple-600" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase font-bold text-slate-500 tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Name / Email</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Department (For Officers)</th>
                      <th className="px-6 py-4">Limits (Up/Search)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 dark:text-slate-100">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value, u.department)}
                            className="text-xs font-bold uppercase bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-1.5 outline-none"
                            disabled={u.id === user?.id} // prevent self-demotion
                          >
                            <option value="USER">User</option>
                            <option value="OFFICER">Officer</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          {u.role === 'OFFICER' ? (
                            <select
                              value={u.department || ''}
                              onChange={(e) => handleRoleChange(u.id, 'OFFICER', e.target.value)}
                              className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-1.5 outline-none"
                            >
                              <option value="">-- Select Department --</option>
                              <option value="Cyber Cell">Cyber Cell</option>
                              <option value="SHO">SHO</option>
                              <option value="Women Help Desk">Women Help Desk</option>
                              <option value="Anti-Corruption Unit">Anti-Corruption Unit</option>
                            </select>
                          ) : (
                            <span className="text-xs text-slate-400 italic">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                            {u.uploadLimit} / {u.searchLimit}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Departments View */}
        {activeTab === 'departments' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
            <h2 className="text-xl font-bold mb-6">Create Department Account</h2>
            
            <form onSubmit={handleCreateDepartment} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10 items-end">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Department Name</label>
                <select required name="name" className="w-full px-4 py-2 border rounded-lg bg-slate-50 dark:bg-slate-950 dark:border-slate-800">
                  <option value="">-- Select Department --</option>
                  <option value="Cyber Cell">Cyber Cell</option>
                  <option value="SHO">SHO</option>
                  <option value="Women Help Desk">Women Help Desk</option>
                  <option value="Anti-Corruption Unit">Anti-Corruption Unit</option>
                  <option value="District SSP Office">District SSP Office</option>
                  <option value="Circle Officer">Circle Officer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Login Email</label>
                <input required type="email" name="email" placeholder="cybercell@up.gov.in" className="w-full px-4 py-2 border rounded-lg bg-slate-50 dark:bg-slate-950 dark:border-slate-800" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Password</label>
                <input required type="password" name="password" placeholder="••••••••" className="w-full px-4 py-2 border rounded-lg bg-slate-50 dark:bg-slate-950 dark:border-slate-800" />
              </div>
              <div>
                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors cursor-pointer">
                  Create Account
                </button>
              </div>
            </form>

            <h2 className="text-lg font-bold mb-4">Existing Department Accounts</h2>
            {loading ? (
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-xs uppercase">
                    <tr>
                      <th className="px-6 py-4 font-bold">Name</th>
                      <th className="px-6 py-4 font-bold">Login Email</th>
                      <th className="px-6 py-4 font-bold">Created At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {departments.map(d => (
                      <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-6 py-4 font-semibold">{d.name}</td>
                        <td className="px-6 py-4">{d.email}</td>
                        <td className="px-6 py-4 text-slate-500">{new Date(d.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {departments.length === 0 && (
                      <tr><td colSpan={3} className="px-6 py-8 text-center text-slate-500">No departments created yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
