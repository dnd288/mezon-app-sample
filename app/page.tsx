'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { BookOpen, CheckCircle, Clock, ShieldCheck, Sparkles, Trophy, Users } from 'lucide-react';
import { UserSession } from '@/types';

export default function LandingPage() {
  const router = Router();
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  function Router() {
    return useRouter();
  }

  useEffect(() => {
    async function checkAuth() {
      // 1. Check if launched inside Mezon Channel App iframe with ?data=...
      const urlParams = new URLSearchParams(window.location.search);
      const hashData = urlParams.get('data');

      if (hashData) {
        try {
          const res = await fetch('/api/auth/mezon-hash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hashData }),
          });
          const data = await res.json();

          if (data.success && data.user) {
            setUser(data.user);
            router.push('/exam');
            return;
          }
        } catch (err) {
          console.error('Hash auth error:', err);
        }
      }

      // 2. Check standard session cookie
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.isLoggedIn && data.user) {
          setUser(data.user);
        }
      } catch (err) {
        console.error('Session check error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Hero Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Official Mezon Channel App</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Discover Your True <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800">
              English CEFR Level
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Take a 12-minute placement exam across Grammar, Vocabulary, and Reading. Receive your CEFR score instantly and join our Mezon Clan to unlock your full detailed report!
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Link
                href="/exam"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Start English Exam
              </Link>
            ) : (
              <Link
                href="/api/auth/login"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Login with Mezon to Begin
              </Link>
            )}

            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>100% Free • No Signup Needed</span>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Quick 12-Min Test</h3>
            <p className="text-slate-600 text-sm">
              30 multiple-choice questions designed to evaluate A1 through C2 levels efficiently.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">CEFR Alignment</h3>
            <p className="text-slate-600 text-sm">
              Standardized weighted scoring algorithm mapped directly to international CEFR bands.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Clan Growth Perks</h3>
            <p className="text-slate-600 text-sm">
              Join the Mezon Clan community to unlock detailed section breakdowns & 7-day action plans.
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900">How It Works</h2>
            <p className="text-slate-600 text-sm">Simple 4-step path to your English placement report</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
            <div className="space-y-2 text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center mx-auto text-sm">
                1
              </div>
              <h4 className="font-bold text-sm text-slate-900">Login via Mezon</h4>
              <p className="text-xs text-slate-500">Log in seamlessly with your Mezon account</p>
            </div>

            <div className="space-y-2 text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center mx-auto text-sm">
                2
              </div>
              <h4 className="font-bold text-sm text-slate-900">Complete Exam</h4>
              <p className="text-xs text-slate-500">30 questions covering Grammar, Vocab & Reading</p>
            </div>

            <div className="space-y-2 text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center mx-auto text-sm">
                3
              </div>
              <h4 className="font-bold text-sm text-slate-900">See Partial Result</h4>
              <p className="text-xs text-slate-500">View your overall CEFR level and accuracy</p>
            </div>

            <div className="space-y-2 text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center mx-auto text-sm">
                4
              </div>
              <h4 className="font-bold text-sm text-slate-900">Join Clan to Unlock</h4>
              <p className="text-xs text-slate-500">Join Mezon Clan to reveal full skill analysis</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-5xl mx-auto px-4 text-center text-xs text-slate-500 space-y-1">
          <p>© {new Date().getFullYear()} Mezon English Exam App. Built with Next.js & Supabase.</p>
        </div>
      </footer>
    </div>
  );
}
