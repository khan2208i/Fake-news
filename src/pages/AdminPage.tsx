import React, { useCallback, useEffect, useState } from 'react';
import { Check, Download, Flag, ShieldAlert, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportReportsToCsv, formatDateTime } from '../utils';
import { getVerdictTextClass, getWorkflowTextClass } from '../components/StatusText';

interface AdminStatus {
  envPasscodeConfigured: boolean;
  claimed: boolean;
  needsFirstRunSetup: boolean;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  createdAt: string;
}

interface AuditEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetId?: string;
  notes?: string;
  createdAt: string;
}

export function AdminPage() {
  const {
    user,
    authToken,
    setSession,
    reports,
    toggleApproveReport,
    toggleFlagReport,
    addReportComment,
    deleteReport,
    pushNotification,
    toast,
  } = useApp();

  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [adminEmail, setAdminEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [serverUsers, setServerUsers] = useState<AdminUserRow[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [tab, setTab] = useState<'reports' | 'flagged' | 'users' | 'announcements' | 'audit'>('reports');

  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');

  const isAdmin = Boolean(authToken && user?.role === 'admin');

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) setStatus(await res.json());
    } catch {
      // Ignore
    }
  }, []);

  const loadAdminOverview = useCallback(async () => {
    if (!authToken || user?.role !== 'admin') return;
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setServerUsers(data.users || []);
        setAuditLog(data.auditLog || []);
      }
    } catch {
      // Ignore
    }
  }, [authToken, user]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (isAdmin) void loadAdminOverview();
  }, [isAdmin, loadAdminOverview]);

  const recordAudit = async (action: string, targetId?: string, notes?: string) => {
    if (!authToken) return;
    await fetch('/api/admin/audit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ action, targetId, notes }),
    });
    void loadAdminOverview();
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail.trim(), passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not initialize admin access.');
        return;
      }
      setSession(data.token, data.user);
      setPasscode('');
      void loadStatus();
      toast('Administrator access initialized and locked.', 'success');
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail.trim(), passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setSession(data.token, data.user);
      setPasscode('');
      toast('Administrator session verified.', 'success');
    } catch {
      setAuthError('Network error during sign-in.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveUser = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      toast('User account removed.', 'info');
      void loadAdminOverview();
    } else {
      toast('Could not remove account.', 'error');
    }
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !annTitle.trim() || !annMessage.trim()) return;
    const res = await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ title: annTitle.trim(), message: annMessage.trim() }),
    });
    if (res.ok) {
      pushNotification({
        title: annTitle.trim(),
        message: annMessage.trim(),
        type: 'announcement',
      });
      setAnnTitle('');
      setAnnMessage('');
      toast('Announcement published.', 'success');
      void loadAdminOverview();
    }
  };

  if (!isAdmin) {
    return (
      <div className="space-y-8 max-w-lg">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white flex items-center gap-3">
            <ShieldAlert className="w-7 h-7 text-red-600" />
            Administrator Access
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Protected by server-verified Bearer token authentication and salted password hashing (`scrypt`).
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-5">
          {status?.needsFirstRunSetup ? (
            <form onSubmit={handleClaim} className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  First-Run Admin Setup
                </h2>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  No administrator passcode is set yet. Choose an email and strong passcode (at least 8 characters) to lock admin access once. You can also override it via the server environment variable <span className="font-mono">TRUTHTRACK_ADMIN_PASSCODE</span>.
                </p>
              </div>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@organization.org"
                required
                className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Create admin passcode (min 8 chars)"
                minLength={8}
                required
                className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-60"
              >
                {busy ? 'Setting up...' : 'Initialize Admin Passcode'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Sign In as Administrator
                </h2>
                <p className="text-xs text-neutral-500">
                  {status?.envPasscodeConfigured
                    ? 'Verified against the configured server environment passcode.'
                    : 'Verified against the claimed server-stored administrator hash.'}
                </p>
              </div>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Administrator passcode"
                required
                className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-60"
              >
                {busy ? 'Verifying...' : 'Unlock Admin Panel'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const flaggedReports = reports.filter((r) => r.flagged);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
            Admin Panel
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Authenticated administrator session ({user?.email}). Review submissions, approve assessments, and manage user accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            exportReportsToCsv(reports);
            void recordAudit('Exported all tracker reports to CSV');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export Report CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-neutral-200/70 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-fit">
        {(
          [
            ['reports', `Reports (${reports.length})`],
            ['flagged', `Flagged (${flaggedReports.length})`],
            ['users', `Accounts (${serverUsers.length})`],
            ['announcements', 'Announcements'],
            ['audit', `Activity (${auditLog.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {(tab === 'reports' || tab === 'flagged') && (
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900/60 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Report</th>
                <th className="py-3 px-4">Status / Verdict</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {(tab === 'flagged' ? flaggedReports : reports).map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500 whitespace-nowrap">
                    {r.id}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-neutral-950 dark:text-white">{r.headline}</p>
                    <p className="text-xs text-neutral-500">
                      {r.approvedByAdmin ? 'Assessment Approved · ' : ''}
                      {r.sourceName}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    <p className={getWorkflowTextClass(r.workflowStatus)}>{r.workflowStatus}</p>
                    <p className={getVerdictTextClass(r.factualVerdict)}>{r.factualVerdict}</p>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        toggleApproveReport(r.id);
                        void recordAudit(
                          r.approvedByAdmin ? 'Revoked approval' : 'Approved assessment',
                          r.id
                        );
                        addReportComment(
                          r.id,
                          r.approvedByAdmin
                            ? 'Admin revoked assessment approval.'
                            : 'Admin reviewed and approved the assessment.',
                          'admin'
                        );
                      }}
                      className="p-1.5 rounded border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      title={r.approvedByAdmin ? 'Revoke approval' : 'Approve assessment'}
                    >
                      <Check className={`w-3.5 h-3.5 ${r.approvedByAdmin ? 'text-red-600' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleFlagReport(r.id);
                        void recordAudit('Toggled flag', r.id);
                      }}
                      className="p-1.5 rounded border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      title="Toggle flag"
                    >
                      <Flag className={`w-3.5 h-3.5 ${r.flagged ? 'text-red-600 fill-red-600' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteReport(r.id);
                        void recordAudit('Deleted report', r.id);
                        toast(`Report ${r.id} removed.`, 'info');
                      }}
                      className="p-1.5 rounded border border-neutral-300 dark:border-neutral-700 hover:text-red-600"
                      title="Delete report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900/60 overflow-x-auto">
          {serverUsers.length === 0 ? (
            <p className="p-8 text-center text-xs text-neutral-500">No registered user accounts yet.</p>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-500">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {serverUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-medium">{u.name}</td>
                    <td className="py-3 px-4 text-xs font-mono text-neutral-500">{u.email}</td>
                    <td className="py-3 px-4 text-xs text-neutral-500">{formatDateTime(u.createdAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleRemoveUser(u.id)}
                        className="text-xs text-red-600 dark:text-red-400 hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'announcements' && (
        <form
          onSubmit={handlePublishAnnouncement}
          className="max-w-xl p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4"
        >
          <h2 className="text-sm font-semibold">Publish Announcement to Notification Center</h2>
          <input
            type="text"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement title"
            required
            className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          />
          <textarea
            rows={4}
            value={annMessage}
            onChange={(e) => setAnnMessage(e.target.value)}
            placeholder="Write a clear message for readers and investigators..."
            required
            className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          />
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Publish Announcement
          </button>
        </form>
      )}

      {tab === 'audit' && (
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900/60 divide-y divide-neutral-100 dark:divide-neutral-800">
          {auditLog.length === 0 ? (
            <p className="p-8 text-center text-xs text-neutral-500">No admin activity recorded yet.</p>
          ) : (
            auditLog.map((entry) => (
              <div key={entry.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-100">
                    {entry.action} {entry.targetId ? `(${entry.targetId})` : ''}
                  </p>
                  <p className="text-neutral-500">{entry.actorEmail}</p>
                </div>
                <span className="font-mono text-neutral-500 tabular-nums">{formatDateTime(entry.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
