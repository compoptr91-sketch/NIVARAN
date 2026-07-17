import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  PlusCircle, 
  FileText, 
  Settings, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Shield, 
  BarChart2,
  Building2
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!user) return null;

  return (
    <aside className="w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen sticky top-0 transition-colors duration-300">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div className="p-2 bg-slate-200 dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-100">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 tracking-tight leading-none">NIVARAN</h1>
          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">UP Police Grievance</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {user.role === 'USER' && (
          <NavLink 
            to="/" 
            end
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <PlusCircle className="w-5 h-5" />
            Submit Complaint
          </NavLink>
        )}

        <NavLink 
          to="/complaints" 
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              isActive 
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
            }`
          }
        >
          <FileText className="w-5 h-5" />
          {user.role === 'USER' ? 'My Complaints' : 'Complaints Queue'}
        </NavLink>

        {user.role === 'ADMIN' && (
          <NavLink 
            to="/admin" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <BarChart2 className="w-5 h-5" />
            Admin Dashboard
          </NavLink>
        )}

        {user.role === 'OFFICER' && (
          <NavLink 
            to="/department" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <Building2 className="w-5 h-5" />
            Department Queue
          </NavLink>
        )}

        <NavLink 
          to="/profile" 
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              isActive 
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
            }`
          }
        >
          <User className="w-5 h-5" />
          My Profile
        </NavLink>

        <NavLink 
          to="/settings" 
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              isActive 
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
            }`
          }
        >
          <Settings className="w-5 h-5" />
          Settings
        </NavLink>
      </nav>

      {/* User Information & Quotas */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-950/20">
        <div className="mb-4">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
          <p className="text-[10px] text-slate-500 truncate mb-2">{user.email}</p>
          <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {user.role}
          </span>
        </div>

        {/* Quota Indicators for Citizens */}
        {user.role === 'USER' && (
          <div className="space-y-2 mb-4 p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex justify-between text-[10px] font-medium text-slate-500 mb-0.5">
                <span>Uploads</span>
                <span>{user.uploadsUsed} / {user.uploadLimit}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-slate-600 dark:bg-slate-400 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (user.uploadsUsed / user.uploadLimit) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-medium text-slate-500 mb-0.5">
                <span>AI Searches</span>
                <span>{user.searchesUsed} / {user.searchLimit}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-slate-600 dark:bg-slate-400 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (user.searchesUsed / user.searchLimit) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-3">
          <button 
            onClick={toggleTheme}
            className="p-1.5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded transition-colors"
            title="Toggle theme"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          
          <button 
            onClick={logout}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-2.5 py-1.5 rounded transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
