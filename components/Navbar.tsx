'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserSession } from '@/types';
import { BookOpen, LogOut, User } from 'lucide-react';

interface NavbarProps {
  user?: UserSession | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user: propUser, onLogout }) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserSession | null | undefined>(propUser);

  useEffect(() => {
    if (propUser !== undefined) {
      setCurrentUser(propUser);
      return;
    }

    // Auto-fetch user session if not passed as prop
    let isMounted = true;
    async function fetchMe() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (isMounted) {
          if (data.isLoggedIn && data.user) {
            setCurrentUser(data.user);
          } else {
            setCurrentUser(null);
          }
        }
      } catch {
        if (isMounted) setCurrentUser(null);
      }
    }
    fetchMe();

    return () => {
      isMounted = false;
    };
  }, [propUser]);

  const handleLogout = async () => {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setCurrentUser(null);
      router.push('/');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const activeUser = propUser !== undefined ? propUser : currentUser;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-violet-700">
              Mezon English
            </span>
            <span className="block text-xs font-semibold text-indigo-600 uppercase tracking-wider">
              Placement Exam
            </span>
          </div>
        </Link>

        {activeUser ? (
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200 shadow-sm">
              {activeUser.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={activeUser.avatar_url} alt={activeUser.display_name || activeUser.mezon_username} className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  {activeUser.mezon_username ? activeUser.mezon_username[0].toUpperCase() : <User className="w-3.5 h-3.5" />}
                </div>
              )}
              <div className="flex flex-col text-left leading-tight">
                <span className="text-xs font-bold text-slate-900 max-w-[140px] truncate">
                  {activeUser.display_name || activeUser.mezon_username}
                </span>
                {activeUser.mezon_username && (
                  <span className="text-[11px] text-indigo-600 font-semibold truncate max-w-[140px]">
                    @{activeUser.mezon_username}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/api/auth/login"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all hover:shadow-indigo-200"
          >
            Login with Mezon
          </Link>
        )}
      </div>
    </header>
  );
};
