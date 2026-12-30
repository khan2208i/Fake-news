import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEMO_ANALYSES, DEMO_REPORTS } from '../data/seedData';
import type {
  AppSettings,
  ChatMessage,
  ContactMessage,
  InvestigationReport,
  NewsAnalysis,
  NotificationItem,
  PageId,
  QuizProgress,
  UserProfile,
  WorkflowStatus,
} from '../types';
import { generateReportId } from '../utils';

const STORAGE_KEYS = {
  analyses: 'truthtrack_analyses_v1',
  reports: 'truthtrack_reports_v1',
  notifications: 'truthtrack_notifications_v1',
  settings: 'truthtrack_settings_v1',
  quiz: 'truthtrack_quiz_v1',
  chat: 'truthtrack_chat_v1',
  recent: 'truthtrack_recent_v1',
  contacts: 'truthtrack_contacts_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues safely
  }
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'en',
  showDemoDataInAnalytics: true,
};

const VALID_PAGES: PageId[] = [
  'home',
  'dashboard',
  'detector',
  'url-analyzer',
  'image-analyzer',
  'verification',
  'tracker',
  'reports',
  'assistant',
  'analytics',
  'learn',
  'quiz',
  'profile',
  'admin',
  'settings',
  'about',
  'contact',
];

function pathToPage(pathname: string): PageId {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return 'home';
  if (VALID_PAGES.includes(clean as PageId)) return clean as PageId;
  return 'not-found';
}

interface ToastMessage {
  id: string;
  text: string;
  kind: 'info' | 'success' | 'error';
}

interface AppContextValue {
  page: PageId;
  navigate: (nextPage: PageId) => void;
  selectedAnalysisId: string | null;
  setSelectedAnalysisId: (id: string | null) => void;
  analyses: NewsAnalysis[];
  reports: InvestigationReport[];
  notifications: NotificationItem[];
  settings: AppSettings;
  quizProgress: QuizProgress;
  chatMessages: ChatMessage[];
  recentlyViewedIds: string[];
  contactMessages: ContactMessage[];
  // Auth state held strictly in memory (never localStorage)
  authToken: string | null;
  user: UserProfile | null;
  setSession: (token: string | null, profile: UserProfile | null) => void;
  logout: () => void;
  // Data mutators
  addAnalysis: (analysis: NewsAnalysis) => void;
  toggleBookmarkAnalysis: (id: string) => void;
  markViewedAnalysis: (id: string) => void;
  addReport: (
    payload: Omit<InvestigationReport, 'id' | 'createdAt' | 'updatedAt' | 'comments'>
  ) => InvestigationReport;
  updateReportStatus: (id: string, status: WorkflowStatus) => void;
  toggleFlagReport: (id: string) => void;
  toggleApproveReport: (id: string) => void;
  toggleBookmarkReport: (id: string) => void;
  addReportComment: (id: string, text: string, role?: 'user' | 'admin') => void;
  addReportEvidenceLink: (id: string, url: string) => void;
  deleteReport: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (item: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  recordQuizAttempt: (score: number, total: number) => void;
  resetQuizProgress: () => void;
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  addContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  clearDemoData: () => void;
  restoreDemoData: () => void;
  clearAllLocalData: () => void;
  importLocalBackup: (jsonText: string) => boolean;
  toast: (text: string, kind?: 'info' | 'success' | 'error') => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<PageId>(() => pathToPage(window.location.pathname));
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);

  const [analyses, setAnalyses] = useState<NewsAnalysis[]>(() =>
    readStorage<NewsAnalysis[]>(STORAGE_KEYS.analyses, DEMO_ANALYSES)
  );
  const [reports, setReports] = useState<InvestigationReport[]>(() =>
    readStorage<InvestigationReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(STORAGE_KEYS.notifications, [
      {
        id: 'notif-welcome',
        title: 'Welcome to TruthTrack AI',
        message:
          'Sample demonstration records are loaded so you can explore charts and dossiers immediately. They are clearly labeled.',
        createdAt: new Date().toISOString(),
        type: 'announcement',
        read: false,
        linkPage: 'dashboard',
      },
    ])
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [quizProgress, setQuizProgress] = useState<QuizProgress>(() =>
    readStorage<QuizProgress>(STORAGE_KEYS.quiz, { bestScore: 0, attempts: 0 })
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readStorage<ChatMessage[]>(STORAGE_KEYS.chat, [
      {
        id: 'bot-welcome',
        role: 'assistant',
        text: "Hello — I'm TruthBot. Ask me how to verify a headline, spot misleading statistics, check an image's context, or interpret an AI analysis report. Note: I provide educational guidance, not final proof of truth.",
        createdAt: new Date().toISOString(),
      },
    ])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recent, ['AN-DEMO-01'])
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    readStorage<ContactMessage[]>(STORAGE_KEYS.contacts, [])
  );

  // Strictly in-memory session token & user state
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((text: string, kind: 'info' | 'success' | 'error' = 'info') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Sync theme & RTL language direction to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dir = settings.language === 'ur' ? 'rtl' : 'ltr';
    root.lang = settings.language;
    writeStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => writeStorage(STORAGE_KEYS.analyses, analyses), [analyses]);
  useEffect(() => writeStorage(STORAGE_KEYS.reports, reports), [reports]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => writeStorage(STORAGE_KEYS.quiz, quizProgress), [quizProgress]);
  useEffect(() => writeStorage(STORAGE_KEYS.chat, chatMessages.slice(-40)), [chatMessages]);
  useEffect(() => writeStorage(STORAGE_KEYS.recent, recentlyViewedIds.slice(0, 10)), [recentlyViewedIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.contacts, contactMessages), [contactMessages]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => setPage(pathToPage(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPage: PageId) => {
    setPage(nextPage);
    const nextPath = nextPage === 'home' ? '/' : `/${nextPage}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setSession = useCallback((token: string | null, profile: UserProfile | null) => {
    setAuthToken(token);
    setUser(profile);
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    toast('Signed out successfully.', 'info');
  }, [toast]);

  const pushNotification = useCallback(
    (item: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
      setNotifications((prev) => [
        {
          ...item,
          id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev.slice(0, 49),
      ]);
    },
    []
  );

  const addAnalysis = useCallback(
    (analysis: NewsAnalysis) => {
      setAnalyses((prev) => [analysis, ...prev]);
      setSelectedAnalysisId(analysis.id);
      setRecentlyViewedIds((prev) => [analysis.id, ...prev.filter((i) => i !== analysis.id)].slice(0, 10));
      pushNotification({
        title: 'AI analysis complete',
        message: `"${analysis.headline.slice(0, 70)}" assessed as: ${analysis.verdict}.`,
        type: 'analysis',
        linkPage: 'reports',
      });
    },
    [pushNotification]
  );

  const toggleBookmarkAnalysis = useCallback((id: string) => {
    setAnalyses((prev) =>
      prev.map((a) => (a.id === id ? { ...a, bookmarked: !a.bookmarked } : a))
    );
  }, []);

  const markViewedAnalysis = useCallback((id: string) => {
    setRecentlyViewedIds((prev) => [id, ...prev.filter((i) => i !== id)].slice(0, 10));
  }, []);

  const addReport = useCallback(
    (payload: Omit<InvestigationReport, 'id' | 'createdAt' | 'updatedAt' | 'comments'>) => {
      const now = new Date().toISOString();
      const newReport: InvestigationReport = {
        ...payload,
        id: generateReportId(reports.length),
        createdAt: now,
        updatedAt: now,
        comments: [],
      };
      setReports((prev) => [newReport, ...prev]);
      pushNotification({
        title: `New report filed (${newReport.id})`,
        message: newReport.headline.slice(0, 80),
        type: 'report',
        linkPage: 'tracker',
      });
      toast(`Report ${newReport.id} saved to tracker.`, 'success');
      return newReport;
    },
    [reports.length, pushNotification, toast]
  );

  const updateReportStatus = useCallback(
    (id: string, status: WorkflowStatus) => {
      setReports((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, workflowStatus: status, updatedAt: new Date().toISOString() } : r
        )
      );
      pushNotification({
        title: `Status updated (${id})`,
        message: `Workflow status changed to ${status}.`,
        type: 'status',
        linkPage: 'tracker',
      });
    },
    [pushNotification]
  );

  const toggleFlagReport = useCallback((id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, flagged: !r.flagged, updatedAt: new Date().toISOString() } : r
      )
    );
  }, []);

  const toggleApproveReport = useCallback((id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, approvedByAdmin: !r.approvedByAdmin, updatedAt: new Date().toISOString() }
          : r
      )
    );
  }, []);

  const toggleBookmarkReport = useCallback((id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, bookmarked: !r.bookmarked } : r))
    );
  }, []);

  const addReportComment = useCallback(
    (id: string, text: string, role?: 'user' | 'admin') => {
      const clean = text.trim();
      if (!clean) return;
      const authorName = user?.name || (role === 'admin' ? 'Administrator' : 'Researcher');
      const finalRole = role || user?.role || 'user';
      setReports((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                updatedAt: new Date().toISOString(),
                comments: [
                  ...r.comments,
                  {
                    id: `cmt_${Date.now()}`,
                    author: authorName,
                    role: finalRole,
                    text: clean,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : r
        )
      );
    },
    [user]
  );

  const addReportEvidenceLink = useCallback((id: string, url: string) => {
    const clean = url.trim();
    if (!/^https?:\/\//i.test(clean)) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === id && !r.evidenceLinks.includes(clean)
          ? {
              ...r,
              updatedAt: new Date().toISOString(),
              evidenceLinks: [...r.evidenceLinks, clean],
            }
          : r
      )
    );
  }, []);

  const deleteReport = useCallback((id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const recordQuizAttempt = useCallback((score: number, total: number) => {
    const pct = Math.round((score / total) * 100);
    setQuizProgress((prev) => ({
      bestScore: Math.max(prev.bestScore, pct),
      attempts: prev.attempts + 1,
      lastScore: pct,
      lastCompletedAt: new Date().toISOString(),
    }));
  }, []);

  const resetQuizProgress = useCallback(() => {
    setQuizProgress({ bestScore: 0, attempts: 0 });
    toast('Quiz progress reset.', 'info');
  }, [toast]);

  const addContactMessage = useCallback(
    (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      const entry: ContactMessage = {
        ...msg,
        id: `msg_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setContactMessages((prev) => [entry, ...prev]);
      toast('Your message has been recorded locally.', 'success');
    },
    [toast]
  );

  const clearDemoData = useCallback(() => {
    setAnalyses((prev) => prev.filter((a) => !a.isDemo));
    setReports((prev) => prev.filter((r) => !r.isDemo));
    toast('Sample demonstration records removed.', 'info');
  }, [toast]);

  const restoreDemoData = useCallback(() => {
    setAnalyses((prev) => {
      const ids = new Set(prev.map((a) => a.id));
      return [...prev, ...DEMO_ANALYSES.filter((d) => !ids.has(d.id))];
    });
    setReports((prev) => {
      const ids = new Set(prev.map((r) => r.id));
      return [...prev, ...DEMO_REPORTS.filter((d) => !ids.has(d.id))];
    });
    toast('Sample demonstration records restored.', 'success');
  }, [toast]);

  const clearAllLocalData = useCallback(() => {
    setAnalyses([]);
    setReports([]);
    setNotifications([]);
    setRecentlyViewedIds([]);
    setContactMessages([]);
    toast('All local analyses and reports cleared.', 'info');
  }, [toast]);

  const importLocalBackup = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed = JSON.parse(jsonText) as {
          analyses?: NewsAnalysis[];
          reports?: InvestigationReport[];
        };
        if (Array.isArray(parsed.analyses)) setAnalyses(parsed.analyses);
        if (Array.isArray(parsed.reports)) setReports(parsed.reports);
        toast('Backup imported successfully.', 'success');
        return true;
      } catch {
        toast('Invalid backup file format.', 'error');
        return false;
      }
    },
    [toast]
  );

  return (
    <AppContext.Provider
      value={{
        page,
        navigate,
        selectedAnalysisId,
        setSelectedAnalysisId,
        analyses,
        reports,
        notifications,
        settings,
        quizProgress,
        chatMessages,
        recentlyViewedIds,
        contactMessages,
        authToken,
        user,
        setSession,
        logout,
        addAnalysis,
        toggleBookmarkAnalysis,
        markViewedAnalysis,
        addReport,
        updateReportStatus,
        toggleFlagReport,
        toggleApproveReport,
        toggleBookmarkReport,
        addReportComment,
        addReportEvidenceLink,
        deleteReport,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        updateSettings,
        recordQuizAttempt,
        resetQuizProgress,
        setChatMessages,
        addContactMessage,
        clearDemoData,
        restoreDemoData,
        clearAllLocalData,
        importLocalBackup,
        toast,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
