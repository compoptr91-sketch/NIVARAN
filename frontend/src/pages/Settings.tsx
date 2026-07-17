import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Bell, Shield, Key } from 'lucide-react';

const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex-1 p-8 text-slate-800 dark:text-slate-200">
      <h2 className="text-3xl font-bold mb-6">Settings</h2>

      <div className="max-w-3xl space-y-6">
        {/* Appearance Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
              {theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold">Appearance</h3>
              <p className="text-sm text-slate-500">Customize how NIVARAN looks on your device</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between py-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-slate-500">Toggle dark theme on or off</p>
            </div>
            <button 
              onClick={toggleTheme}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm opacity-70">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Notifications</h3>
              <p className="text-sm text-slate-500">Manage how you receive alerts</p>
            </div>
          </div>
          
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-slate-500">Receive complaint updates via email</p>
              </div>
              <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-300 cursor-not-allowed">
                <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-1" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">SMS Alerts</p>
                <p className="text-sm text-slate-500">Receive important updates via SMS</p>
              </div>
              <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-300 cursor-not-allowed">
                <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-1" />
              </button>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">Note: Notification preferences are currently managed by system administrators.</p>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm opacity-70">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Security</h3>
              <p className="text-sm text-slate-500">Manage your account security</p>
            </div>
          </div>
          
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
             <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-slate-500">Update your account password</p>
              </div>
              <button disabled className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-lg text-sm font-medium cursor-not-allowed">
                Update
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
