
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AppLogoIcon, UsersIcon, ArrowRightOnRectangleIcon, TrashIcon } from './icons/Icons';
import { User } from '../types';

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [allUsers, setAllUsers] = useState<(User & { password?: string })[]>([]);

  useEffect(() => {
    const loadUsers = () => {
        const usersStr = localStorage.getItem('users');
        if (usersStr) {
            try {
                const parsedUsers = JSON.parse(usersStr);
                if (Array.isArray(parsedUsers)) {
                    setAllUsers(parsedUsers);
                } else {
                    setAllUsers([]);
                }
            } catch (error) {
                console.error("Failed to parse users list in admin dashboard:", error);
                setAllUsers([]);
            }
        }
    };
    loadUsers();
  }, []);

  const handleDeleteUser = (usernameToDelete: string) => {
      if (!window.confirm(`Are you sure you want to delete user "${usernameToDelete}"? This will permanently delete all their data.`)) {
          return;
      }

      // 1. Remove user from users list
      const updatedUsers = allUsers.filter(u => u.username !== usernameToDelete);
      setAllUsers(updatedUsers);
      localStorage.setItem('users', JSON.stringify(updatedUsers));

      // 2. Remove user data
      localStorage.removeItem(`expenses_${usernameToDelete}`);
      localStorage.removeItem(`income_${usernameToDelete}`);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-30">
        <div className="container mx-auto px-4 py-3 max-w-5xl flex justify-between items-center">
          <div className="flex items-center gap-3">
              <div className="bg-red-600 p-2 rounded-lg">
                  <AppLogoIcon className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold">
                  Daily Khoroch <span className="text-sm font-normal opacity-75 ml-2 border-l border-slate-600 pl-2">Admin Console</span>
              </h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-slate-400">Super Admin</p>
              </div>
              <button
                  onClick={logout}
                  className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                  title="Logout"
              >
                  <ArrowRightOnRectangleIcon className="w-6 h-6" />
              </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-6 max-w-5xl">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
             <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm flex items-center justify-between">
                 <div>
                     <p className="text-sm text-slate-500 dark:text-slate-400">Total Users</p>
                     <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{allUsers.length}</p>
                 </div>
                 <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
                     <UsersIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                 </div>
             </div>
         </div>

         <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden">
             <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                 <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Registered Users</h2>
                 <span className="text-sm text-slate-500 dark:text-slate-400">Manage system access</span>
             </div>
             
             {allUsers.length === 0 ? (
                 <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                     No users registered yet.
                 </div>
             ) : (
                 <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Username</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {allUsers.map((u, index) => (
                                <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td className="p-4 text-slate-800 dark:text-slate-200 font-medium">{u.name}</td>
                                    <td className="p-4 text-slate-600 dark:text-slate-400 font-mono text-sm">{u.username}</td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={() => handleDeleteUser(u.username)}
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 p-2 rounded-md transition-colors"
                                            title="Delete User"
                                        >
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
             )}
         </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
