import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Building2, UploadCloud, Search } from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="flex-1 p-8 text-slate-800 dark:text-slate-200">
      <h2 className="text-3xl font-bold mb-6">My Profile</h2>
      
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl">
        <div className="flex items-center gap-6 mb-8 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500">
            <User className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-bold">{user.name}</h3>
            <p className="text-slate-500">{user.email}</p>
            <span className="inline-block mt-2 px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              {user.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
              <div className="flex items-center gap-2 mt-1">
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{user.name}</span>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
              <div className="flex items-center gap-2 mt-1">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{user.email}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Account Role</label>
              <div className="flex items-center gap-2 mt-1">
                <Shield className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{user.role}</span>
              </div>
            </div>
            {user.department && (
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Department</label>
                <div className="flex items-center gap-2 mt-1">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">{user.department}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {user.role === 'USER' && (
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-lg font-bold mb-4">Usage & Limits</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <UploadCloud className="w-4 h-4" />
                  <span className="text-sm font-semibold">Uploads Used</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold">{user.uploadsUsed}</span>
                  <span className="text-sm text-slate-500 mb-1">/ {user.uploadLimit}</span>
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Search className="w-4 h-4" />
                  <span className="text-sm font-semibold">AI Searches Used</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold">{user.searchesUsed}</span>
                  <span className="text-sm text-slate-500 mb-1">/ {user.searchLimit}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
