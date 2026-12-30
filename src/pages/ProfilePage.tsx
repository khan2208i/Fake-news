import React, { useState } from 'react';
import { LogOut, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatShortDate } from '../utils';
import { getVerdictTextClass } from '../components/StatusText';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export function ProfilePage() {
  const {
    user,
    authToken,
    setSession,
    logout,
    analyses,
    reports,
    navigate,
    setSelectedAnalysisId,
    toast,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [localNotice, setLocalNotice] = useState<string | null>(null);
  const [demoCodeShown, setDemoCodeShown] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Profile editor state
  const [editName, setEditName] = useState(user?.name || '');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [editOrg, setEditOrg] = useState(user?.organization || '');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLocalNotice(null);
    setBusy(true);
    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Registration failed.');
          return;
        }
        setSession(data.token, data.user);
        setEditName(data.user.name);
        setEditBio(data.user.bio || '');
        setEditOrg(data.user.organization || '');
        toast('Account created and signed in.', 'success');
      } else if (mode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Sign-in failed.');
          return;
        }
        setSession(data.token, data.user);
        setEditName(data.user.name);
        setEditBio(data.user.bio || '');
        setEditOrg(data.user.organization || '');
        toast('Signed in successfully.', 'success');
      } else if (mode === 'forgot') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Could not generate reset code.');
          return;
        }
        setLocalNotice(data.localNotice || data.message);
        if (data.demoResetCode) {
          setDemoCodeShown(data.demoResetCode);
          setResetCode(data.demoResetCode);
        }
        setMode('reset');
      } else if (mode === 'reset') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code: resetCode, newPassword: password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Password reset failed.');
          return;
        }
        toast('Password updated. Please sign in.', 'success');
        setDemoCodeShown(null);
        setPassword('');
        setMode('login');
      }
    } catch {
      setError('Network error while contacting the authentication server.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !user) return;
    if (user.role === 'admin' && user.id === 'admin_master') {
      toast('Master administrator profile is managed via server setup.', 'info');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          bio: editBio.trim(),
          organization: editOrg.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not update profile.', 'error');
        return;
      }
      setSession(authToken, data.user);
      toast('Profile updated.', 'success');
    } catch {
      toast('Network error saving profile.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const bookmarkedAnalyses = analyses.filter((a) => a.bookmarked);
  const myReports = user
    ? reports.filter((r) => r.submittedBy === user.name || r.bookmarked)
    : reports.filter((r) => r.bookmarked);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          User Profile & Accounts
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Passwords are securely salted and hashed on the server (`scrypt`). Session tokens are held strictly in memory for safety.
        </p>
      </div>

      {!user ? (
        <div className="max-w-md p-6 sm:p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5">
          <div className="flex gap-1 p-1 rounded-md bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-1.5 text-xs font-medium rounded ${
                mode === 'login' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white' : 'text-neutral-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(null); }}
              className={`flex-1 py-1.5 text-xs font-medium rounded ${
                mode === 'register' ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white' : 'text-neutral-500'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ayesha Khan"
                  className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>

            {mode === 'reset' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  One-Time Reset Code
                </label>
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
            )}

            {mode !== 'forgot' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {mode === 'reset' ? 'New Password (min 8 chars)' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  minLength={mode === 'login' ? 1 : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
            )}

            {localNotice && (
              <div className="p-3 text-xs rounded-md bg-neutral-100 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 space-y-1">
                <p>{localNotice}</p>
                {demoCodeShown && (
                  <p className="font-mono font-semibold text-red-600 dark:text-red-400">
                    Local code: {demoCodeShown}
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="p-3 text-xs rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md"
            >
              {busy
                ? 'Processing...'
                : mode === 'register'
                ? 'Create Account'
                : mode === 'forgot'
                ? 'Generate Reset Code'
                : mode === 'reset'
                ? 'Update Password'
                : 'Sign In'}
            </button>
          </form>

          <div className="text-center text-xs text-neutral-500">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => { setMode('forgot'); setError(null); }}
                className="hover:underline"
              >
                Forgot password?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); setLocalNotice(null); }}
                className="hover:underline"
              >
                Back to sign in
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold">{user.name}</h2>
                  <p className="text-xs text-neutral-500">
                    {user.email} · {user.role === 'admin' ? 'Administrator' : 'Member'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  School / Organization
                </label>
                <input
                  type="text"
                  value={editOrg}
                  onChange={(e) => setEditOrg(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 rounded-md"
              >
                Save Changes
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-3">
              <h3 className="text-sm font-semibold">Saved & Bookmarked Analyses ({bookmarkedAnalyses.length})</h3>
              {bookmarkedAnalyses.length === 0 ? (
                <p className="text-xs text-neutral-500">Bookmark dossiers to keep them here.</p>
              ) : (
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {bookmarkedAnalyses.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setSelectedAnalysisId(a.id);
                        navigate('reports');
                      }}
                      className="w-full py-2.5 text-left hover:opacity-80"
                    >
                      <p className="text-sm font-medium line-clamp-1">{a.headline}</p>
                      <p className={`text-xs ${getVerdictTextClass(a.verdict)}`}>
                        {a.verdict} · {formatShortDate(a.createdAt)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-3">
              <h3 className="text-sm font-semibold">Personal & Bookmarked Report History ({myReports.length})</h3>
              {myReports.length === 0 ? (
                <p className="text-xs text-neutral-500">No reports filed under your account yet.</p>
              ) : (
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {myReports.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => navigate('tracker')}
                      className="w-full py-2.5 text-left hover:opacity-80"
                    >
                      <p className="text-sm font-medium line-clamp-1">{r.headline}</p>
                      <p className="text-xs text-neutral-500">
                        {r.id} · {r.workflowStatus} · {formatShortDate(r.createdAt)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
