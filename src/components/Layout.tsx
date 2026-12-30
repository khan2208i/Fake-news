import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileSearch,
  FileText,
  Globe,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Info,
  Languages,
  LayoutDashboard,
  Link2,
  Mail,
  Menu,
  Moon,
  SearchCheck,
  Settings,
  ShieldAlert,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../i18n';
import type { PageId } from '../types';
import { formatDateTime } from '../utils';

interface NavItem {
  id: Exclude<PageId, 'not-found'>;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: Array<{ key: 'overview' | 'investigate' | 'knowledge' | 'account'; items: NavItem[] }> = [
  {
    key: 'overview',
    items: [
      { id: 'home', icon: Home },
      { id: 'dashboard', icon: LayoutDashboard },
      { id: 'analytics', icon: BarChart3 },
    ],
  },
  {
    key: 'investigate',
    items: [
      { id: 'detector', icon: FileSearch },
      { id: 'url-analyzer', icon: Link2 },
      { id: 'image-analyzer', icon: ImageIcon },
      { id: 'verification', icon: SearchCheck },
      { id: 'tracker', icon: ClipboardList },
      { id: 'reports', icon: FileText },
      { id: 'assistant', icon: Bot },
    ],
  },
  {
    key: 'knowledge',
    items: [
      { id: 'learn', icon: BookOpen },
      { id: 'quiz', icon: HelpCircle },
    ],
  },
  {
    key: 'account',
    items: [
      { id: 'profile', icon: User },
      { id: 'admin', icon: ShieldAlert },
      { id: 'settings', icon: Settings },
      { id: 'about', icon: Info },
      { id: 'contact', icon: Mail },
    ],
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    page,
    navigate,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    updateSettings,
    user,
    toasts,
    dismissToast,
  } = useApp();

  const t = TRANSLATIONS[settings.language];
  const isRtl = settings.language === 'ur';
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Close drawers on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentPageLabel =
    page === 'not-found' ? 'Page Not Found' : t.pages[page];

  const handleNav = (id: Exclude<PageId, 'not-found'>) => {
    navigate(id);
    setMobileOpen(false);
  };

  const renderNavList = (isCollapsedView: boolean) => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.key}>
          {!isCollapsedView && (
            <p className="px-3 mb-2 text-[11px] font-medium tracking-wider uppercase text-neutral-500 dark:text-neutral-500">
              {t.navGroups[group.key]}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map(({ id, icon: Icon }) => {
              const active = page === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNav(id)}
                  title={t.pages[id]}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors rounded-md whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${
                    active
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-medium'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-neutral-950 dark:hover:text-white'
                  } ${isCollapsedView ? 'justify-center px-2' : ''}`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-red-500 dark:text-red-600' : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  />
                  {!isCollapsedView && <span className="truncate">{t.pages[id]}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  // Full editorial public landing page uses a clean 3-zone top bar + full-width layout
  if (page === 'home') {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 transition-colors">
        <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 glass-panel">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-xl font-bold tracking-tight whitespace-nowrap shrink-0 text-neutral-950 dark:text-white"
            >
              {t.brand}
            </button>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-300">
              <button
                type="button"
                onClick={() => navigate('detector')}
                className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.pages.detector}
              </button>
              <button
                type="button"
                onClick={() => navigate('verification')}
                className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.pages.verification}
              </button>
              <button
                type="button"
                onClick={() => navigate('tracker')}
                className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.pages.tracker}
              </button>
              <button
                type="button"
                onClick={() => navigate('learn')}
                className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.pages.learn}
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.pages.about}
              </button>
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {t.exploreDashboard}
              </button>
            </div>
          </div>
        </header>

        <main>{children}</main>

        <ToastHost toasts={toasts} dismissToast={dismissToast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 transition-colors">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0d0d0f] sticky top-0 h-screen transition-[width] duration-200 ${
          isRtl ? 'border-l' : 'border-r'
        } ${collapsed ? 'w-[68px]' : 'w-64'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-lg font-bold tracking-tight whitespace-nowrap truncate text-neutral-950 dark:text-white"
            >
              {t.brand}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-lg font-bold text-red-600 mx-auto"
              aria-label={t.brand}
            >
              TT
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-md text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
            ) : isRtl ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderNavList(collapsed)}

        {!collapsed && (
          <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 shrink-0">
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="w-full text-left flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 flex items-center justify-center text-xs font-semibold shrink-0">
                {user ? user.name.slice(0, 2).toUpperCase() : 'G'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                  {user ? user.name : 'Guest Workspace'}
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                  {user ? (user.role === 'admin' ? 'Administrator' : 'Member') : 'Sign in to sync'}
                </p>
              </div>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0d0d0f] h-full flex flex-col border-r border-neutral-200 dark:border-neutral-800 z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800">
              <span className="font-display text-lg font-bold">{t.brand}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-neutral-600 dark:text-neutral-300"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList(false)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-neutral-200 dark:border-neutral-800 glass-panel flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-md"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white hidden sm:inline whitespace-nowrap"
              >
                {t.brand}
              </button>
              <span className="text-neutral-400 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-neutral-950 dark:text-white truncate">
                {currentPageLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                updateSettings({ language: settings.language === 'en' ? 'ur' : 'en' })
              }
              className="px-2.5 py-1.5 text-xs font-medium rounded-md text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5 whitespace-nowrap"
              aria-label="Switch language"
            >
              <Languages className="w-4 h-4" />
              <span className="hidden sm:inline">
                {settings.language === 'en' ? 'اردو' : 'EN'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className="p-2 rounded-md text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors"
              aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="p-2 rounded-md text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-600" />
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute top-12 ${
                    isRtl ? 'left-0' : 'right-0'
                  } w-80 max-w-[90vw] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-xl z-50 overflow-hidden`}
                >
                  <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-red-600 dark:text-red-400 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 dark:divide-neutral-800">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-neutral-500">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.linkPage) navigate(n.linkPage);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 transition-colors ${
                            n.read ? 'opacity-65' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[11px] font-mono tabular-nums text-neutral-500 mt-1">
                            {formatDateTime(n.createdAt)}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('detector')}
              className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap"
            >
              {t.startAnalysis}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-[1360px] w-full mx-auto animate-enter">
          {children}
        </main>

        <footer className="border-t border-neutral-200 dark:border-neutral-800 px-6 py-5 text-xs text-neutral-500 dark:text-neutral-400 flex flex-wrap items-center justify-between gap-4 no-print">
          <p>
            TruthTrack AI — Computer Science Science Exhibition Project · Built for transparent news verification
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              {t.pages.about}
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              {t.pages.contact}
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ language: settings.language === 'en' ? 'ur' : 'en' })}
              className="hover:text-neutral-900 dark:hover:text-white transition-colors flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5" />
              {settings.language === 'en' ? 'English / اردو' : 'اردو / English'}
            </button>
          </div>
        </footer>
      </div>

      <ToastHost toasts={toasts} dismissToast={dismissToast} />
    </div>
  );
}

function ToastHost({
  toasts,
  dismissToast,
}: {
  toasts: Array<{ id: string; text: string; kind: 'info' | 'success' | 'error' }>;
  dismissToast: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm no-print">
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={`flex items-start justify-between gap-3 px-4 py-3 text-xs font-medium rounded-lg shadow-lg border ${
            item.kind === 'error'
              ? 'bg-red-950 text-red-100 border-red-800'
              : item.kind === 'success'
              ? 'bg-neutral-900 text-white border-neutral-700 dark:bg-white dark:text-neutral-950 dark:border-neutral-300'
              : 'bg-neutral-900 text-neutral-100 border-neutral-800'
          }`}
        >
          <span>{item.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(item.id)}
            className="opacity-70 hover:opacity-100 shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
