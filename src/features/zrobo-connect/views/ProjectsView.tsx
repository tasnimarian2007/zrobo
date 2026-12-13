import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Code2,
  Cpu,
  ExternalLink,
  Flag,
  GitFork,
  Heart,
  HelpCircle,
  History,
  MessageSquare,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  CommentItem,
  ContentVisibility,
  DifficultyLevel,
  EngineerProfile,
  ProjectCategory,
  ProjectItem,
  ProjectRevisionItem,
  ProjectStatus,
  ProjectUpdateItem,
  createProjectSchema,
} from '../types/connect';
import { formatCategoryLabel, formatTimestamp, safeExternalUrl, slugify } from '../lib/eventStatus';
import { STUDIO_IMAGES } from '../data/starterCatalog';
import { EngineerAvatar } from '../components/EngineerAvatar';

interface ProjectsViewProps {
  projects: ProjectItem[];
  engineers: EngineerProfile[];
  onRefreshProjects: () => Promise<void>;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (targetType: 'project', targetId: string, title: string, subtitle?: string) => Promise<void>;
  onAskForHelp: (project: ProjectItem) => void;
  onViewProfileByUid: (uid: string) => void;
  onReport: (targetType: 'project', targetId: string, title: string) => void;
  openCreateInitially?: boolean;
  onClearCreateInitial?: () => void;
  initialProjectId?: string | null;
  onClearInitialProject?: () => void;
}

const CATEGORIES: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All disciplines' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'ai_ml', label: 'AI & Vision' },
  { id: 'programming', label: 'Software' },
  { id: 'iot', label: 'IoT' },
];

const COVER_CHOICES = [
  { label: 'Quadruped Lab', url: STUDIO_IMAGES.quadruped },
  { label: '6-DOF Manipulator', url: STUDIO_IMAGES.arm },
  { label: 'Autonomous MAV', url: STUDIO_IMAGES.drone },
  { label: 'ESP32-S3 PCB', url: STUDIO_IMAGES.pcb },
  { label: 'Competition Arena', url: STUDIO_IMAGES.arena },
];

export function ProjectsView({
  projects,
  engineers,
  onRefreshProjects,
  bookmarkedIds,
  onToggleBookmark,
  onAskForHelp,
  onViewProfileByUid,
  onReport,
  openCreateInitially,
  onClearCreateInitial,
  initialProjectId,
  onClearInitialProject,
}: ProjectsViewProps) {
  const { user, profile, signInWithGoogle } = useAuth();
  const [category, setCategory] = useState<'all' | ProjectCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [detailTab, setDetailTab] = useState<'overview' | 'components' | 'code' | 'updates' | 'history' | 'comments'>('overview');
  const [showWizard, setShowWizard] = useState(false);
  const [remixSource, setRemixSource] = useState<ProjectItem | null>(null);

  const engineerAvatarByUid = useMemo(() => {
    const map = new Map<string, string>();
    engineers.forEach((e) => {
      if (e.avatarUrl) map.set(e.uid, e.avatarUrl);
    });
    return map;
  }, [engineers]);

  // Project subcollections
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [updates, setUpdates] = useState<ProjectUpdateItem[]>([]);
  const [revisions, setRevisions] = useState<ProjectRevisionItem[]>([]);
  const [likedLocal, setLikedLocal] = useState<Record<string, boolean>>({});
  const [newComment, setNewComment] = useState('');
  const [newUpdateTitle, setNewUpdateTitle] = useState('');
  const [newUpdateBody, setNewUpdateBody] = useState('');
  const [newRevNote, setNewRevNote] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (openCreateInitially) {
      setRemixSource(null);
      setShowWizard(true);
      onClearCreateInitial?.();
    }
  }, [openCreateInitially, onClearCreateInitial]);

  useEffect(() => {
    if (initialProjectId) {
      const found = projects.find((p) => p.id === initialProjectId);
      if (found) {
        setSelectedProject(found);
        setDetailTab('overview');
      }
      onClearInitialProject?.();
    }
  }, [initialProjectId, projects, onClearInitialProject]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Load subcollections for real Firestore projects
  useEffect(() => {
    if (!selectedProject || selectedProject.isStarter) {
      setComments([]);
      setUpdates([]);
      setRevisions([]);
      return;
    }
    const pid = selectedProject.id;
    let active = true;

    async function loadSub() {
      try {
        const [cSnap, uSnap, rSnap] = await Promise.all([
          getDocs(query(collection(db, 'projects', pid, 'comments'), orderBy('createdAt', 'desc'), limit(40))),
          getDocs(query(collection(db, 'projects', pid, 'updates'), orderBy('createdAt', 'desc'), limit(20))),
          getDocs(query(collection(db, 'projects', pid, 'revisions'), orderBy('createdAt', 'desc'), limit(20))),
        ]);
        if (!active) return;
        setComments(cSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommentItem, 'id'>) })));
        setUpdates(uSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectUpdateItem, 'id'>) })));
        setRevisions(rSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectRevisionItem, 'id'>) })));

        if (user) {
          const likeDoc = await getDoc(doc(db, 'projects', pid, 'likes', user.uid));
          if (active) setLikedLocal((prev) => ({ ...prev, [pid]: likeDoc.exists() }));
        }
      } catch (err) {
        console.error('Error loading project subcollections:', err);
      }
    }
    loadSub();
    return () => {
      active = false;
    };
  }, [selectedProject, user]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hay = `${p.title} ${p.shortDescription || ''} ${p.ownerDisplayName} ${(p.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, category, searchTerm]);

  const handleToggleLike = async (proj: ProjectItem) => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    if (proj.isStarter) {
      setLikedLocal((prev) => ({ ...prev, [proj.id]: !prev[proj.id] }));
      return;
    }
    const alreadyLiked = Boolean(likedLocal[proj.id]);
    const likeRef = doc(db, 'projects', proj.id, 'likes', user.uid);
    const projRef = doc(db, 'projects', proj.id);
    try {
      if (alreadyLiked) {
        await deleteDoc(likeRef);
        await updateDoc(projRef, { likeCount: Math.max(0, proj.likeCount - 1), updatedAt: serverTimestamp() });
      } else {
        await setDoc(likeRef, { userId: user.uid, createdAt: serverTimestamp() });
        await updateDoc(projRef, { likeCount: proj.likeCount + 1, updatedAt: serverTimestamp() });
      }
      setLikedLocal((prev) => ({ ...prev, [proj.id]: !alreadyLiked }));
      await onRefreshProjects();
      setSelectedProject((cur) =>
        cur && cur.id === proj.id
          ? { ...cur, likeCount: alreadyLiked ? Math.max(0, cur.likeCount - 1) : cur.likeCount + 1 }
          : cur,
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `projects/${proj.id}/likes/${user.uid}`);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !user || !profile || !newComment.trim()) return;
    if (selectedProject.isStarter) {
      setComments((prev) => [
        {
          id: `local_${Date.now()}`,
          authorId: user.uid,
          authorUsername: profile.username,
          authorDisplayName: profile.displayName,
          body: newComment.trim(),
          isAnswer: false,
          helpfulCount: 0,
          createdAtLabel: 'Just now',
        },
        ...prev,
      ]);
      setNewComment('');
      return;
    }
    setBusyAction(true);
    const cid = `cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'projects', selectedProject.id, 'comments', cid), {
        authorId: user.uid,
        authorUsername: profile.username,
        authorDisplayName: profile.displayName,
        body: newComment.trim().slice(0, 2000),
        isAnswer: false,
        helpfulCount: 0,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'projects', selectedProject.id), {
        commentCount: selectedProject.commentCount + 1,
        updatedAt: serverTimestamp(),
      });
      setComments((prev) => [
        {
          id: cid,
          authorId: user.uid,
          authorUsername: profile.username,
          authorDisplayName: profile.displayName,
          body: newComment.trim(),
          isAnswer: false,
          helpfulCount: 0,
          createdAtLabel: 'Just now',
        },
        ...prev,
      ]);
      setNewComment('');
      onRefreshProjects();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${selectedProject.id}/comments/${cid}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || selectedProject.isStarter || !user || !newUpdateTitle.trim() || !newUpdateBody.trim()) return;
    setBusyAction(true);
    const uid = `upd_${Date.now()}`;
    try {
      await setDoc(doc(db, 'projects', selectedProject.id, 'updates', uid), {
        authorId: user.uid,
        title: newUpdateTitle.trim().slice(0, 120),
        body: newUpdateBody.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setUpdates((prev) => [
        { id: uid, authorId: user.uid, title: newUpdateTitle.trim(), body: newUpdateBody.trim(), createdAtLabel: 'Just now' },
        ...prev,
      ]);
      setNewUpdateTitle('');
      setNewUpdateBody('');
      showToast('Project update posted to timeline.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${selectedProject.id}/updates/${uid}`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || selectedProject.isStarter || !user || !newRevNote.trim()) return;
    setBusyAction(true);
    const rid = `rev_${Date.now()}`;
    const nextNo = revisions.length + 1;
    try {
      await setDoc(doc(db, 'projects', selectedProject.id, 'revisions', rid), {
        versionNo: nextNo,
        authorId: user.uid,
        note: newRevNote.trim().slice(0, 300),
        docsSummary: (selectedProject.docsArchitecture || selectedProject.shortDescription || '').slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setRevisions((prev) => [
        {
          id: rid,
          versionNo: nextNo,
          authorId: user.uid,
          note: newRevNote.trim(),
          docsSummary: selectedProject.docsArchitecture || selectedProject.shortDescription,
          createdAtLabel: 'Just now',
        },
        ...prev,
      ]);
      setNewRevNote('');
      showToast(`Documentation snapshot #${nextNo} saved.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${selectedProject.id}/revisions/${rid}`);
    } finally {
      setBusyAction(false);
    }
  };

  // Detail View
  if (selectedProject) {
    const isLiked = Boolean(likedLocal[selectedProject.id]);
    const isBookmarked = bookmarkedIds.has(`project_${selectedProject.id}`);
    const isOwner = Boolean(user && selectedProject.ownerId === user.uid);
    const safeRepo = safeExternalUrl(selectedProject.repoUrl);

    return (
      <motion.div
        key={selectedProject.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSelectedProject(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to projects
          </button>

          {toastMsg && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              {toastMsg}
            </span>
          )}
        </div>

        <article className="surface-card rounded-2xl overflow-hidden">
          {selectedProject.coverImageUrl && (
            <div className="aspect-[21/9] max-h-[420px] w-full bg-slate-100 overflow-hidden relative">
              <img
                src={selectedProject.coverImageUrl}
                alt={selectedProject.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10">
            {/* Mandatory Non-Removable Remix Attribution Banner (§7.8) */}
            {selectedProject.remixOfTitle && (
              <div className="mb-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-center gap-2">
                <GitFork className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Remixed from <strong className="text-slate-900">{selectedProject.remixOfTitle}</strong> by{' '}
                  <strong className="text-slate-900">{selectedProject.remixOfAuthor || 'original engineer'}</strong>
                </span>
              </div>
            )}

            {/* Clean unboxed metadata row */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
              <span className="font-medium text-blue-700">{formatCategoryLabel(selectedProject.category)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatCategoryLabel(selectedProject.difficulty)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatCategoryLabel(selectedProject.status)}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedProject.license || 'All rights reserved'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{selectedProject.viewCount.toLocaleString()} views</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-slate-950 tracking-tight mb-3">
              {selectedProject.title}
            </h1>
            {selectedProject.shortDescription && (
              <p className="text-base text-slate-600 leading-relaxed max-w-3xl mb-6">
                {selectedProject.shortDescription}
              </p>
            )}

            {/* Owner & Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-y border-slate-100">
              <button
                type="button"
                onClick={() => onViewProfileByUid(selectedProject.ownerId)}
                className="flex items-center gap-3 text-left group cursor-pointer"
              >
                <EngineerAvatar
                  src={engineerAvatarByUid.get(selectedProject.ownerId)}
                  name={selectedProject.ownerDisplayName}
                  size="md"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {selectedProject.ownerDisplayName}
                  </p>
                  <p className="text-xs text-slate-500">
                    @{selectedProject.ownerUsername} · Published{' '}
                    {selectedProject.createdAtLabel || formatTimestamp(selectedProject.createdAt)}
                  </p>
                </div>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleLike(selectedProject)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer tabular-nums ${
                    isLiked
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                  {selectedProject.likeCount + (selectedProject.isStarter && isLiked ? 1 : 0)}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onToggleBookmark('project', selectedProject.id, selectedProject.title, selectedProject.shortDescription)
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    isBookmarked
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-blue-600 text-blue-600' : ''}`} />
                  {isBookmarked ? 'Saved' : 'Save'}
                </button>

                {selectedProject.allowRemix && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        signInWithGoogle();
                        return;
                      }
                      setRemixSource(selectedProject);
                      setShowWizard(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    <GitFork className="w-3.5 h-3.5" />
                    Remix
                  </button>
                )}

                {selectedProject.acceptHelpRequests && !isOwner && (
                  <button
                    type="button"
                    onClick={() => onAskForHelp(selectedProject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Ask this engineer for help
                  </button>
                )}

                {user && !isOwner && (
                  <button
                    type="button"
                    onClick={() => onReport('project', selectedProject.id, selectedProject.title)}
                    aria-label="Report project"
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Section Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto py-4 border-b border-slate-100">
              {[
                { id: 'overview', label: 'Documentation' },
                { id: 'components', label: `Components (${selectedProject.componentsList?.length || 0})` },
                { id: 'code', label: 'Code & Repository' },
                { id: 'updates', label: `Updates (${updates.length})` },
                { id: 'history', label: 'Documentation History' },
                { id: 'comments', label: `Discussion (${selectedProject.commentCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id as typeof detailTab)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    detailTab === t.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="pt-8">
              {detailTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 space-y-8">
                    {[
                      { heading: '01. Problem Statement', body: selectedProject.docsProblem },
                      { heading: '02. Engineering Objectives', body: selectedProject.docsObjectives },
                      { heading: '03. System Architecture', body: selectedProject.docsArchitecture },
                      { heading: '04. Technical Challenges', body: selectedProject.docsChallenges },
                      { heading: '05. Solutions Implemented', body: selectedProject.docsSolutions },
                      { heading: '06. Key Learnings', body: selectedProject.docsLearnings },
                    ]
                      .filter((s) => s.body)
                      .map((section) => (
                        <section key={section.heading}>
                          <h2 className="text-base font-semibold text-slate-950 mb-2">{section.heading}</h2>
                          <p className="text-sm text-slate-600 leading-7 whitespace-pre-line">{section.body}</p>
                        </section>
                      ))}
                  </div>

                  <aside className="space-y-6 lg:border-l lg:border-slate-100 lg:pl-8">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-900 mb-2.5">Topics & Tags</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {(selectedProject.tags || []).length > 0
                          ? (selectedProject.tags || []).join('  ·  ')
                          : 'No tags specified'}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-100">
                      <h3 className="text-xs font-semibold text-slate-900 mb-2">Hardware Safety Notice</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Always verify current ratings, battery fusing, and mechanical clearances independently before
                        reproducing student robotics hardware builds.
                      </p>
                    </div>
                  </aside>
                </div>
              )}

              {detailTab === 'components' && (
                <div className="max-w-2xl">
                  <h2 className="text-base font-semibold text-slate-950 mb-4 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-blue-600" />
                    Bill of Materials & Subsystems
                  </h2>
                  {(selectedProject.componentsList || []).length === 0 ? (
                    <p className="text-sm text-slate-500">No components listed for this project yet.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100 border-y border-slate-100">
                      {(selectedProject.componentsList || []).map((item, idx) => (
                        <li key={idx} className="py-3.5 flex items-center justify-between text-sm">
                          <span className="text-slate-800">{item}</span>
                          <span className="text-xs font-mono text-slate-400 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {detailTab === 'code' && (
                <div className="space-y-6 max-w-3xl">
                  {safeRepo && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500">External Repository (opens outside ZRobo)</p>
                        <p className="text-sm font-mono text-slate-900 mt-0.5 break-all">{safeRepo}</p>
                      </div>
                      <a
                        href={safeRepo}
                        target="_blank"
                        rel="noopener noreferrer nofollow ugc"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-900 hover:border-slate-300 transition-colors"
                      >
                        Open repository
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {selectedProject.codeSnippet ? (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                          <Code2 className="w-4 h-4 text-slate-400" />
                          Reference Code Excerpt ({selectedProject.codeLanguage || 'text'}) — Inert Display Only
                        </span>
                      </div>
                      <pre className="p-5 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-6">
                        <code>{selectedProject.codeSnippet}</code>
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No code snippet attached to this case study.</p>
                  )}
                </div>
              )}

              {detailTab === 'updates' && (
                <div className="max-w-2xl space-y-6">
                  {isOwner && !selectedProject.isStarter && (
                    <form onSubmit={handleAddUpdate} className="p-5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                      <p className="text-xs font-semibold text-slate-900">Post a build log update</p>
                      <input
                        type="text"
                        value={newUpdateTitle}
                        onChange={(e) => setNewUpdateTitle(e.target.value)}
                        placeholder="Milestone title (e.g., Rev 1.3 IMU vibration test)"
                        className="w-full px-3 py-2 text-sm rounded-xl bg-white border border-slate-200 focus:border-slate-900 focus:outline-none"
                        required
                      />
                      <textarea
                        rows={3}
                        value={newUpdateBody}
                        onChange={(e) => setNewUpdateBody(e.target.value)}
                        placeholder="Share test results, design changes, or next steps..."
                        className="w-full px-3 py-2 text-sm rounded-xl bg-white border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                        required
                      />
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                      >
                        Publish update
                      </button>
                    </form>
                  )}

                  {updates.length === 0 ? (
                    <p className="text-sm text-slate-500">No timeline updates posted yet.</p>
                  ) : (
                    <div className="space-y-5">
                      {updates.map((u) => (
                        <div key={u.id} className="pb-5 border-b border-slate-100 last:border-0">
                          <p className="text-xs text-slate-400 mb-1">
                            {u.createdAtLabel || formatTimestamp(u.createdAt)}
                          </p>
                          <h3 className="text-sm font-semibold text-slate-900 mb-1">{u.title}</h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{u.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'history' && (
                <div className="max-w-2xl space-y-6">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-start gap-2.5">
                    <History className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span>
                      <strong>Documentation history (immutable snapshots):</strong> Records major documentation
                      milestones for peer reference. This is snapshot history, not Git version control.
                    </span>
                  </div>

                  {isOwner && !selectedProject.isStarter && (
                    <form onSubmit={handleSaveRevision} className="flex gap-2">
                      <input
                        type="text"
                        value={newRevNote}
                        onChange={(e) => setNewRevNote(e.target.value)}
                        placeholder="Snapshot note (e.g., Added BOM and CAN-FD timing notes)"
                        className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
                        required
                      />
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        Save snapshot
                      </button>
                    </form>
                  )}

                  {revisions.length === 0 ? (
                    <p className="text-sm text-slate-500">Initial published documentation snapshot active.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 border-y border-slate-100">
                      {revisions.map((r) => (
                        <div key={r.id} className="py-4">
                          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                            <span className="font-mono font-semibold text-slate-800">Snapshot #{r.versionNo}</span>
                            <span>{r.createdAtLabel || formatTimestamp(r.createdAt)}</span>
                          </div>
                          <p className="text-sm text-slate-700">{r.note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'comments' && (
                <div className="max-w-2xl space-y-6">
                  {user && profile ? (
                    <form onSubmit={handleAddComment} className="flex gap-2.5">
                      <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Ask a technical question or share feedback..."
                        className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
                        required
                      />
                      <button
                        type="submit"
                        disabled={busyAction}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Post
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Sign in with Google to join the engineering discussion on this project.
                    </p>
                  )}

                  {comments.length === 0 ? (
                    <p className="text-sm text-slate-500">No comments yet. Be the first to share technical feedback.</p>
                  ) : (
                    <div className="space-y-4">
                      {comments.map((c) => (
                        <div key={c.id} className="pb-4 border-b border-slate-100 last:border-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                            <span className="font-semibold text-slate-900">{c.authorDisplayName}</span>
                            <span>@{c.authorUsername}</span>
                            <span aria-hidden="true">·</span>
                            <span>{c.createdAtLabel || formatTimestamp(c.createdAt)}</span>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">{c.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>

        {showWizard && (
          <ProjectWizardModal
            remixSource={remixSource}
            onClose={() => {
              setShowWizard(false);
              setRemixSource(null);
            }}
            onCreated={async (created) => {
              await onRefreshProjects();
              setShowWizard(false);
              setRemixSource(null);
              setSelectedProject(created);
              showToast('Project published to ZRobo Connect.');
            }}
          />
        )}
      </motion.div>
    );
  }

  // Projects Showcase Grid
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
            Engineering Project Showcase
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Structured robotics case studies, bills of materials, open remixes, and verified build logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              signInWithGoogle();
              return;
            }
            setRemixSource(null);
            setShowWizard(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 transition-all shrink-0 cursor-pointer shadow-[0_2px_10px_rgba(15,23,42,0.12)]"
        >
          <Plus className="w-4 h-4" />
          Publish project
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl overflow-x-auto">
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-cat-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 bg-white rounded-lg shadow-sm"
                  />
                )}
                <span className="relative z-10">{c.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects, tags, builders..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white rounded-xl border border-slate-200/90 focus:border-slate-900 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Showcase Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center">
          <p className="text-base font-semibold text-slate-900 mb-1">No projects match your filter</p>
          <p className="text-sm text-slate-500 mb-5">Try another engineering discipline or publish the first case study.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSearchTerm('');
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((proj, index) => (
            <motion.article
              key={proj.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.2), ease: [0.16, 1, 0.3, 1] }}
              onClick={() => {
                setSelectedProject(proj);
                setDetailTab('overview');
              }}
              className="surface-card surface-card-hover rounded-2xl overflow-hidden cursor-pointer flex flex-col group"
            >
              <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden relative">
                {proj.coverImageUrl ? (
                  <img
                    src={proj.coverImageUrl}
                    alt={proj.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full bg-engineering-grid flex items-center justify-center text-slate-400 text-xs font-mono">
                    {proj.title}
                  </div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-medium text-blue-700">{formatCategoryLabel(proj.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatCategoryLabel(proj.difficulty)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatCategoryLabel(proj.status)}</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-slate-900 transition-colors shrink-0" />
                </div>

                <h2 className="text-lg font-bold text-slate-950 tracking-tight mb-2 group-hover:text-blue-700 transition-colors">
                  {proj.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-5 flex-1">
                  {proj.shortDescription}
                </p>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <EngineerAvatar
                      src={engineerAvatarByUid.get(proj.ownerId)}
                      name={proj.ownerDisplayName}
                      size="xs"
                      className="w-6 h-6 rounded-md text-[10px]"
                    />
                    <span className="font-medium text-slate-800 truncate">{proj.ownerDisplayName}</span>
                  </span>
                  <div className="flex items-center gap-4 tabular-nums shrink-0">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-slate-400" />
                      {proj.likeCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                      {proj.commentCount}
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showWizard && (
          <ProjectWizardModal
            remixSource={remixSource}
            onClose={() => {
              setShowWizard(false);
              setRemixSource(null);
            }}
            onCreated={async (created) => {
              await onRefreshProjects();
              setShowWizard(false);
              setRemixSource(null);
              setSelectedProject(created);
              showToast('Project published to ZRobo Connect.');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Multi-step Project Publish / Remix Wizard Modal
// ---------------------------------------------------------------------------
function ProjectWizardModal({
  remixSource,
  onClose,
  onCreated,
}: {
  remixSource: ProjectItem | null;
  onClose: () => void;
  onCreated: (project: ProjectItem) => Promise<void>;
}) {
  const { user, profile } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState(remixSource ? `Remix of ${remixSource.title}`.slice(0, 120) : '');
  const [shortDescription, setShortDescription] = useState(remixSource?.shortDescription || '');
  const [category, setCategory] = useState<ProjectCategory>(remixSource?.category || 'robotics');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(remixSource?.difficulty || 'intermediate');
  const [status, setStatus] = useState<ProjectStatus>('in_progress');
  const [visibility, setVisibility] = useState<ContentVisibility>(profile?.isMinor ? 'connections' : 'public');
  const [coverImageUrl, setCoverImageUrl] = useState(remixSource?.coverImageUrl || COVER_CHOICES[0].url);
  const [tagsRaw, setTagsRaw] = useState((remixSource?.tags || ['robotics', 'esp32']).join(', '));
  const [docsProblem, setDocsProblem] = useState(remixSource?.docsProblem || '');
  const [docsObjectives, setDocsObjectives] = useState(remixSource?.docsObjectives || '');
  const [docsArchitecture, setDocsArchitecture] = useState(remixSource?.docsArchitecture || '');
  const [docsChallenges, setDocsChallenges] = useState(remixSource?.docsChallenges || '');
  const [docsSolutions, setDocsSolutions] = useState(remixSource?.docsSolutions || '');
  const [componentsRaw, setComponentsRaw] = useState((remixSource?.componentsList || []).join('\n'));
  const [repoUrl, setRepoUrl] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('cpp');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [license, setLicense] = useState('MIT License');
  const [allowRemix, setAllowRemix] = useState(true);
  const [acceptHelpRequests, setAcceptHelpRequests] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setError(null);

    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''))
      .filter(Boolean)
      .slice(0, 10);
    const componentsList = componentsRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    const parsed = createProjectSchema.safeParse({
      title,
      shortDescription,
      category,
      difficulty,
      status,
      visibility,
      tags,
      docsProblem,
      docsObjectives,
      docsArchitecture,
      docsChallenges,
      docsSolutions,
      componentsList,
      repoUrl,
      codeSnippet,
      codeLanguage,
      license,
      allowRemix,
      acceptHelpRequests,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your project details.');
      return;
    }

    setSaving(true);
    const projectId = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const slug = slugify(parsed.data.title);
    const payload = {
      ownerId: user.uid,
      ownerUsername: profile.username,
      ownerDisplayName: profile.displayName,
      slug,
      title: parsed.data.title,
      shortDescription: parsed.data.shortDescription || '',
      category: parsed.data.category,
      difficulty: parsed.data.difficulty,
      status: parsed.data.status,
      visibility: parsed.data.visibility,
      contentStatus: 'published' as const,
      coverImageUrl,
      tags: parsed.data.tags,
      docsProblem: parsed.data.docsProblem || '',
      docsObjectives: parsed.data.docsObjectives || '',
      docsArchitecture: parsed.data.docsArchitecture || '',
      docsChallenges: parsed.data.docsChallenges || '',
      docsSolutions: parsed.data.docsSolutions || '',
      docsLearnings: '',
      componentsList: parsed.data.componentsList,
      repoUrl: parsed.data.repoUrl || '',
      codeSnippet: parsed.data.codeSnippet || '',
      codeLanguage: parsed.data.codeLanguage || 'cpp',
      license: parsed.data.license || 'MIT License',
      allowRemix: parsed.data.allowRemix,
      acceptHelpRequests: parsed.data.acceptHelpRequests,
      remixOfProjectId: remixSource ? remixSource.id : '',
      remixOfTitle: remixSource ? remixSource.title.slice(0, 120) : '',
      remixOfAuthor: remixSource ? remixSource.ownerDisplayName.slice(0, 60) : '',
      likeCount: 0,
      commentCount: 0,
      viewCount: 1,
      featured: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'projects', projectId), payload);
      await onCreated({ id: projectId, ...payload, createdAtLabel: 'Just now' });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${projectId}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        className="surface-card max-w-2xl w-full rounded-2xl p-6 sm:p-8 my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs font-medium text-blue-600">
              {remixSource ? `Remixing "${remixSource.title}"` : 'Engineering Case Study'} · Step {step} of 3
            </p>
            <h2 className="text-xl font-bold text-slate-950 tracking-tight">Publish Project</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handlePublish} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Project title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Autonomous Line-Following Rover v2"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Short summary</label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise overview of architecture, performance targets, and hardware."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Discipline</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="robotics">Robotics</option>
                    <option value="electronics">Electronics</option>
                    <option value="mechanical">Mechanical</option>
                    <option value="ai_ml">AI / ML</option>
                    <option value="programming">Software</option>
                    <option value="iot">IoT</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Build status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="planning">Planning</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Visibility</label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as ContentVisibility)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="public">Public</option>
                    <option value="connections">Connections</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Cover photography preset</label>
                <div className="grid grid-cols-5 gap-2">
                  {COVER_CHOICES.map((ch) => (
                    <button
                      key={ch.url}
                      type="button"
                      onClick={() => setCoverImageUrl(ch.url)}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        coverImageUrl === ch.url ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-transparent'
                      }`}
                    >
                      <img src={ch.url} alt={ch.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Problem Statement</label>
                <textarea
                  rows={2}
                  value={docsProblem}
                  onChange={(e) => setDocsProblem(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Engineering Objectives</label>
                <textarea
                  rows={2}
                  value={docsObjectives}
                  onChange={(e) => setDocsObjectives(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">System Architecture</label>
                <textarea
                  rows={3}
                  value={docsArchitecture}
                  onChange={(e) => setDocsArchitecture(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Challenges</label>
                  <textarea
                    rows={2}
                    value={docsChallenges}
                    onChange={(e) => setDocsChallenges(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Solutions</label>
                  <textarea
                    rows={2}
                    value={docsSolutions}
                    onChange={(e) => setDocsSolutions(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Components / Bill of Materials (one per line)
                </label>
                <textarea
                  rows={3}
                  value={componentsRaw}
                  onChange={(e) => setComponentsRaw(e.target.value)}
                  placeholder="ESP32-S3 DevKit&#10;BNO085 9-DOF IMU&#10;4x N20 Micro Metal Gearmotors"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Repository URL (https://)</label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">License</label>
                  <select
                    value={license}
                    onChange={(e) => setLicense(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="MIT License">MIT License</option>
                    <option value="Apache-2.0">Apache-2.0</option>
                    <option value="CERN-OHL-S v2">CERN-OHL-S v2 (Open Hardware)</option>
                    <option value="CC BY-SA 4.0">CC BY-SA 4.0</option>
                    <option value="All rights reserved">All rights reserved</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-700">Reference Code Snippet (optional)</label>
                  <select
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-0.5 bg-white"
                  >
                    <option value="cpp">C++</option>
                    <option value="python">Python</option>
                    <option value="c">C</option>
                    <option value="rust">Rust</option>
                  </select>
                </div>
                <textarea
                  rows={4}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="// Control loop or kinematics helper..."
                  className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={allowRemix} onChange={(e) => setAllowRemix(e.target.checked)} />
                  Allow attributed remixes
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptHelpRequests}
                    onChange={(e) => setAcceptHelpRequests(e.target.checked)}
                  />
                  Accept &ldquo;Ask for help&rdquo; requests
                </label>
              </div>
            </div>
          )}

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep((s) => (s - 1) as 1 | 2 | 3) : onClose())}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {step > 1 ? 'Previous step' : 'Cancel'}
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
                className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? 'Publishing...' : 'Publish case study'}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}
