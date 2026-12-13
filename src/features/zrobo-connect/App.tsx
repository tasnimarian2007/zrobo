import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import './index.css';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { AlertCircle, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar, NavTab } from './components/Navbar';
import { OnboardingModal } from './components/OnboardingModal';
import { ReportModal } from './components/ReportModal';
import { FeedView } from './views/FeedView';
import { ProjectsView } from './views/ProjectsView';
import { EngineersView } from './views/EngineersView';
import { MessagesView } from './views/MessagesView';
import { OpportunitiesView } from './views/OpportunitiesView';
import { NotificationsView, SavedView } from './views/SavedAndNotificationsView';
import { AdminView } from './views/AdminView';
import {
  STARTER_ARTICLES,
  STARTER_EVENTS,
  STARTER_POSTS,
  STARTER_PROFILES,
  STARTER_PROJECTS,
  ZROBO_LOGO_PATH,
} from './data/starterCatalog';
import {
  BookmarkRecord,
  ConnectionRecord,
  EditorialArticle,
  EngineerProfile,
  FeedPost,
  NotificationRecord,
  OpportunityEvent,
  ProjectItem,
  ReportTargetType,
} from './types/connect';

function ConnectShell() {
  const { user, authReady, profile, needsOnboarding, authError, clearAuthError, signInWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('feed');

  // Public + live Firestore collections
  const [liveProjects, setLiveProjects] = useState<ProjectItem[]>([]);
  const [livePosts, setLivePosts] = useState<FeedPost[]>([]);
  const [liveEngineers, setLiveEngineers] = useState<EngineerProfile[]>([]);
  const [liveEvents, setLiveEvents] = useState<OpportunityEvent[]>([]);
  const [liveArticles, setLiveArticles] = useState<EditorialArticle[]>([]);

  // Authenticated social/user state
  const [connections, setConnections] = useState<ConnectionRecord[]>([]);
  const [followingUids, setFollowingUids] = useState<Set<string>>(new Set());
  const [blockedUids, setBlockedUids] = useState<Set<string>>(new Set());
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  // Navigation & cross-view intents
  const [openCreateProject, setOpenCreateProject] = useState(false);
  const [initialProjectId, setInitialProjectId] = useState<string | null>(null);
  const [selectedProfileUid, setSelectedProfileUid] = useState<string | null>(null);
  const [msgTargetUid, setMsgTargetUid] = useState<string | null>(null);
  const [msgProjectHelp, setMsgProjectHelp] = useState<ProjectItem | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    targetType: ReportTargetType;
    targetId: string;
    title: string;
    snapshotText?: string;
  } | null>(null);

  const loadProjects = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'projects'),
          where('contentStatus', '==', 'published'),
          where('visibility', '==', 'public'),
          limit(40),
        ),
      );
      setLiveProjects(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) })));
    } catch (err) {
      console.error('Load projects warning:', err);
    }
  }, []);

  const loadPosts = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'posts'),
          where('contentStatus', '==', 'published'),
          where('visibility', '==', 'public'),
          limit(40),
        ),
      );
      setLivePosts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FeedPost, 'id'>) })));
    } catch (err) {
      console.error('Load posts warning:', err);
    }
  }, []);

  const loadEngineers = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'profiles'),
          where('status', '==', 'active'),
          where('profileVisibility', '==', 'public'),
          limit(40),
        ),
      );
      setLiveEngineers(snap.docs.map((d) => d.data() as EngineerProfile));
    } catch (err) {
      console.error('Load engineers warning:', err);
    }
  }, []);

  const loadOpportunities = useCallback(async () => {
    try {
      const [evSnap, artSnap] = await Promise.all([
        getDocs(query(collection(db, 'events'), where('publicationStatus', '==', 'published'), limit(30))),
        getDocs(query(collection(db, 'articles'), where('status', '==', 'published'), limit(20))),
      ]);
      setLiveEvents(evSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OpportunityEvent, 'id'>) })));
      setLiveArticles(artSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EditorialArticle, 'id'>) })));
    } catch (err) {
      console.error('Load opportunities warning:', err);
    }
  }, []);

  const loadUserNetwork = useCallback(async () => {
    if (!user) {
      setFollowingUids(new Set());
      setBlockedUids(new Set());
      setBookmarks([]);
      return;
    }
    try {
      const [folSnap, blkSnap, bmkSnap] = await Promise.all([
        getDocs(query(collection(db, 'follows'), where('followerId', '==', user.uid), limit(100))),
        getDocs(query(collection(db, 'blocks'), where('blockerId', '==', user.uid), limit(100))),
        getDocs(query(collection(db, 'bookmarks'), where('userId', '==', user.uid), limit(100))),
      ]);
      setFollowingUids(new Set(folSnap.docs.map((d) => String(d.data().followeeId))));
      setBlockedUids(new Set(blkSnap.docs.map((d) => String(d.data().blockedId))));
      setBookmarks(bmkSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookmarkRecord, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'network');
    }
  }, [user]);

  // Initial bounded fetches
  useEffect(() => {
    loadProjects();
    loadPosts();
    loadEngineers();
    loadOpportunities();
  }, [loadProjects, loadPosts, loadEngineers, loadOpportunities]);

  useEffect(() => {
    if (authReady) {
      loadUserNetwork();
    }
  }, [authReady, loadUserNetwork]);

  // Real-time listeners for connections & notifications when signed in
  useEffect(() => {
    if (!authReady || !user) {
      setConnections([]);
      setNotifications([]);
      return;
    }

    const unsubConn = onSnapshot(
      query(collection(db, 'connections'), where('participants', 'array-contains', user.uid), limit(100)),
      (snap) => {
        setConnections(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConnectionRecord, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'connections'),
    );

    const unsubNotif = onSnapshot(
      query(collection(db, 'notifications'), where('recipientId', '==', user.uid), limit(40)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }));
        list.sort((a, b) => {
          const toMs = (v: unknown): number => {
            if (!v) return 0;
            if (typeof v === 'object' && v !== null && 'toDate' in v && typeof (v as { toDate: () => Date }).toDate === 'function') {
              return (v as { toDate: () => Date }).toDate().getTime();
            }
            if (typeof v === 'string') return new Date(v).getTime() || 0;
            return 0;
          };
          return toMs(b.createdAt) - toMs(a.createdAt);
        });
        setNotifications(list);
      },
      (err) => {
        console.error('Notifications listener warning:', err);
      },
    );

    return () => {
      unsubConn();
      unsubNotif();
    };
  }, [authReady, user]);

  // Merge live Firestore data ahead of curated starter catalog (deduped by id)
  const projects = useMemo(() => {
    const liveIds = new Set(liveProjects.map((p) => p.id));
    return [...liveProjects, ...STARTER_PROJECTS.filter((p) => !liveIds.has(p.id))];
  }, [liveProjects]);

  const posts = useMemo(() => {
    const liveIds = new Set(livePosts.map((p) => p.id));
    return [...livePosts, ...STARTER_POSTS.filter((p) => !liveIds.has(p.id))];
  }, [livePosts]);

  const engineers = useMemo(() => {
    const map = new Map<string, EngineerProfile>();
    if (profile) map.set(profile.uid, profile);
    liveEngineers.forEach((e) => map.set(e.uid, e));
    STARTER_PROFILES.forEach((e) => {
      if (!map.has(e.uid)) map.set(e.uid, e);
    });
    return Array.from(map.values());
  }, [liveEngineers, profile]);

  const events = useMemo(() => {
    const liveIds = new Set(liveEvents.map((e) => e.id));
    return [...liveEvents, ...STARTER_EVENTS.filter((e) => !liveIds.has(e.id))];
  }, [liveEvents]);

  const articles = useMemo(() => {
    const liveIds = new Set(liveArticles.map((a) => a.id));
    return [...liveArticles, ...STARTER_ARTICLES.filter((a) => !liveIds.has(a.id))];
  }, [liveArticles]);

  const connectedUids = useMemo(() => {
    if (!user) return new Set<string>();
    const ids = new Set<string>();
    connections
      .filter((c) => c.status === 'accepted')
      .forEach((c) => {
        const peer = c.participants.find((id) => id !== user.uid);
        if (peer) ids.add(peer);
      });
    return ids;
  }, [connections, user]);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => `${b.targetType}_${b.targetId}`)),
    [bookmarks],
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleToggleBookmark = async (
    targetType: 'project' | 'post' | 'event',
    targetId: string,
    title: string,
    subtitle?: string,
  ) => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    const cleanTarget = targetId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
    const bid = `${user.uid}_${targetType}_${cleanTarget}`;
    const existing = bookmarks.find((b) => b.id === bid);
    try {
      if (existing) {
        await deleteDoc(doc(db, 'bookmarks', bid));
        setBookmarks((prev) => prev.filter((b) => b.id !== bid));
      } else {
        const record: BookmarkRecord = {
          id: bid,
          userId: user.uid,
          targetType,
          targetId: cleanTarget,
          title: title.slice(0, 160),
          subtitle: (subtitle || '').slice(0, 200),
        };
        await setDoc(doc(db, 'bookmarks', bid), {
          userId: record.userId,
          targetType: record.targetType,
          targetId: record.targetId,
          title: record.title,
          subtitle: record.subtitle,
          createdAt: serverTimestamp(),
        });
        setBookmarks((prev) => [record, ...prev]);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `bookmarks/${bid}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-slate-900 pb-16 md:pb-0">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(t) => {
          setActiveTab(t);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        unreadNotifications={unreadNotifications}
        onOpenNewProject={() => {
          setActiveTab('projects');
          setOpenCreateProject(true);
        }}
        onOpenOwnProfile={() => {
          if (user) {
            setSelectedProfileUid(user.uid);
            setActiveTab('engineers');
          }
        }}
      />

      {authError && (
        <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {authError}
            </span>
            <button type="button" onClick={clearAuthError} className="p-1 hover:bg-rose-100 rounded-lg cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'feed' && (
              <FeedView
                posts={posts}
                projects={projects}
                events={events}
                engineers={engineers}
                followingUids={followingUids}
                connectedUids={connectedUids}
                bookmarkedIds={bookmarkedIds}
                onRefreshPosts={loadPosts}
                onToggleBookmark={handleToggleBookmark}
                onOpenProject={(pid) => {
                  setInitialProjectId(pid);
                  setActiveTab('projects');
                }}
                onOpenProfile={(uid) => {
                  setSelectedProfileUid(uid);
                  setActiveTab('engineers');
                }}
                onGoToTab={(tab) => setActiveTab(tab)}
                onReport={(targetType, targetId, title) => setReportTarget({ targetType, targetId, title })}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsView
                projects={projects}
                engineers={engineers}
                onRefreshProjects={loadProjects}
                bookmarkedIds={bookmarkedIds}
                onToggleBookmark={handleToggleBookmark}
                onAskForHelp={(proj) => {
                  if (!user) {
                    signInWithGoogle();
                    return;
                  }
                  setMsgProjectHelp(proj);
                  setActiveTab('messages');
                }}
                onViewProfileByUid={(uid) => {
                  setSelectedProfileUid(uid);
                  setActiveTab('engineers');
                }}
                onReport={(targetType, targetId, title) => setReportTarget({ targetType, targetId, title })}
                openCreateInitially={openCreateProject}
                onClearCreateInitial={() => setOpenCreateProject(false)}
                initialProjectId={initialProjectId}
                onClearInitialProject={() => setInitialProjectId(null)}
              />
            )}

            {activeTab === 'engineers' && (
              <EngineersView
                engineers={engineers}
                projects={projects}
                connections={connections}
                followingUids={followingUids}
                blockedUids={blockedUids}
                onRefreshNetwork={async () => {
                  await Promise.all([loadUserNetwork(), loadEngineers()]);
                }}
                onOpenProject={(pid) => {
                  setInitialProjectId(pid);
                  setActiveTab('projects');
                }}
                onStartMessage={(target) => {
                  setMsgTargetUid(target.uid);
                  setActiveTab('messages');
                }}
                onReport={(targetType, targetId, title) => setReportTarget({ targetType, targetId, title })}
                selectedProfileUid={selectedProfileUid}
                onSelectProfileUid={setSelectedProfileUid}
              />
            )}

            {activeTab === 'opportunities' && (
              <OpportunitiesView
                events={events}
                articles={articles}
                bookmarkedIds={bookmarkedIds}
                onToggleBookmark={handleToggleBookmark}
              />
            )}

            {activeTab === 'messages' && (
              <MessagesView
                engineers={engineers}
                projects={projects}
                connections={connections}
                initialTargetUid={msgTargetUid}
                initialProjectHelp={msgProjectHelp}
                onClearInitialIntent={() => {
                  setMsgTargetUid(null);
                  setMsgProjectHelp(null);
                }}
                onOpenProject={(pid) => {
                  setInitialProjectId(pid);
                  setActiveTab('projects');
                }}
                onGoToEngineers={() => setActiveTab('engineers')}
                onReportConversation={(pairKey, snapshotText) =>
                  setReportTarget({
                    targetType: 'message',
                    targetId: pairKey,
                    title: 'Direct message conversation',
                    snapshotText,
                  })
                }
              />
            )}

            {activeTab === 'saved' && (
              <SavedView
                bookmarks={bookmarks}
                onRemoveBookmark={(b) => handleToggleBookmark(b.targetType, b.targetId, b.title, b.subtitle)}
                onNavigateBookmark={(b) => {
                  if (b.targetType === 'project') {
                    setInitialProjectId(b.targetId);
                    setActiveTab('projects');
                  } else if (b.targetType === 'event') {
                    setActiveTab('opportunities');
                  } else {
                    setActiveTab('feed');
                  }
                }}
              />
            )}

            {activeTab === 'notifications' && <NotificationsView notifications={notifications} />}

            {activeTab === 'admin' && (
              <AdminView
                totalMembers={engineers.length}
                totalProjects={projects.length}
                totalPosts={posts.length}
                totalEvents={events.length}
                onRefreshGlobalData={async () => {
                  await Promise.all([loadOpportunities(), loadProjects(), loadPosts()]);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Minimalist Footer */}
      <footer className="border-t border-slate-900/[0.06] bg-white mt-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={ZROBO_LOGO_PATH}
              alt="ZRobo"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain mix-blend-multiply opacity-90"
            />
            <span className="text-xs text-slate-400">Build Together. Learn Together. Connect Globally.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500">
            <button type="button" onClick={() => setActiveTab('projects')} className="hover:text-slate-900 cursor-pointer">
              Projects
            </button>
            <button type="button" onClick={() => setActiveTab('opportunities')} className="hover:text-slate-900 cursor-pointer">
              Opportunities
            </button>
            <button type="button" onClick={() => setActiveTab('engineers')} className="hover:text-slate-900 cursor-pointer">
              Community Guidelines
            </button>
            <span className="text-slate-400">© {new Date().getFullYear()} ZRobo Connect</span>
          </div>
        </div>
      </footer>

      {/* First-Time Onboarding Modal */}
      {user && needsOnboarding && <OnboardingModal />}

      {/* Safety Report Modal */}
      {reportTarget && (
        <ReportModal
          targetType={reportTarget.targetType}
          targetId={reportTarget.targetId}
          targetTitle={reportTarget.title}
          snapshotText={reportTarget.snapshotText}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <div className="zrobo-connect-root min-h-screen rounded-2xl overflow-hidden">
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <AuthProvider>
            <ConnectShell />
          </AuthProvider>
        </MotionConfig>
      </ErrorBoundary>
    </div>
  );
}
