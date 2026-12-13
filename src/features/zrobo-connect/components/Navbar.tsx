import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Bookmark,
  LogOut,
  Plus,
  Shield,
  User as UserIcon,
  Compass,
  FolderKanban,
  Users,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ZROBO_LOGO_PATH } from '../data/starterCatalog';
import { EngineerAvatar } from './EngineerAvatar';

export type NavTab =
  | 'feed'
  | 'projects'
  | 'engineers'
  | 'opportunities'
  | 'messages'
  | 'saved'
  | 'notifications'
  | 'admin';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadNotifications: number;
  onOpenNewProject: () => void;
  onOpenOwnProfile: () => void;
}

const PRIMARY_LINKS: { id: NavTab; label: string }[] = [
  { id: 'feed', label: 'Feed' },
  { id: 'projects', label: 'Projects' },
  { id: 'engineers', label: 'Engineers' },
  { id: 'opportunities', label: 'Opportunities' },
  { id: 'messages', label: 'Messages' },
];

export function Navbar({
  activeTab,
  onSelectTab,
  unreadNotifications,
  onOpenNewProject,
  onOpenOwnProfile,
}: NavbarProps) {
  const { user, profile, isAdmin, signInWithGoogle, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-900/[0.06]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Company Logo at Top Left (clean single brand anchor) */}
          <button
            type="button"
            onClick={() => onSelectTab('feed')}
            className="flex items-center shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg cursor-pointer group"
            aria-label="ZRobo Connect Home"
          >
            <img
              src={ZROBO_LOGO_PATH}
              alt="ZRobo"
              referrerPolicy="no-referrer"
              className="h-9 sm:h-10 w-auto object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {PRIMARY_LINKS.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelectTab(link.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                    isActive ? 'text-slate-950' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="zrobo-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-slate-950 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action / Account Menu */}
          <div className="flex items-center gap-3 shrink-0" ref={menuRef}>
            {!user ? (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_2px_10px_rgba(15,23,42,0.14)] cursor-pointer"
              >
                Sign in with Google
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenNewProject}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 shadow-[0_2px_10px_rgba(15,23,42,0.14)] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Publish
                </button>

                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  className="relative flex items-center gap-2.5 p-1 pr-2.5 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-colors cursor-pointer shrink-0"
                >
                  <EngineerAvatar
                    src={profile?.avatarUrl || user.photoURL}
                    name={profile?.displayName || user.displayName || 'Z'}
                    size="xs"
                  />
                  <span className="hidden lg:inline text-sm font-medium text-slate-800 max-w-[110px] truncate">
                    {profile?.displayName || user.displayName || 'Member'}
                  </span>
                  {unreadNotifications > 0 && (
                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-4 sm:right-8 top-16 w-60 surface-card rounded-2xl p-1.5 z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {profile?.displayName || user.displayName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {profile ? `@${profile.username}` : 'Complete onboarding'}
                        </p>
                      </div>

                      <div className="py-1">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenOwnProfile();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors cursor-pointer"
                        >
                          <UserIcon className="w-4 h-4 text-slate-400" />
                          Engineer Profile & Privacy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onSelectTab('notifications');
                          }}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Bell className="w-4 h-4 text-slate-400" />
                            Notifications
                          </span>
                          {unreadNotifications > 0 && (
                            <span className="text-xs font-semibold text-blue-600 tabular-nums">
                              {unreadNotifications} new
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onSelectTab('saved');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors cursor-pointer"
                        >
                          <Bookmark className="w-4 h-4 text-slate-400" />
                          Saved Items
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              onSelectTab('admin');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-blue-700 font-medium hover:bg-blue-50/70 transition-colors cursor-pointer"
                          >
                            <Shield className="w-4 h-4 text-blue-600" />
                            Admin Console
                          </button>
                        )}
                      </div>

                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            signOut();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Compact <= 56px, respects 15% mobile sticky cap) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-900/[0.08] px-2 h-14 flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {[
          { id: 'feed' as NavTab, label: 'Feed', icon: Compass },
          { id: 'projects' as NavTab, label: 'Projects', icon: FolderKanban },
          { id: 'engineers' as NavTab, label: 'Network', icon: Users },
          { id: 'opportunities' as NavTab, label: 'Events', icon: Calendar },
          { id: 'messages' as NavTab, label: 'Messages', icon: MessageSquare },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-slate-950' : 'text-slate-400'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
