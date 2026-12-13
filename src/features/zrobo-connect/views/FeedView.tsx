import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Code2,
  Flag,
  Heart,
  HelpCircle,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  CommentItem,
  EngineerProfile,
  FeedPost,
  OpportunityEvent,
  PostCategory,
  PostKind,
  ProjectItem,
} from '../types/connect';
import { deriveEventStatus, formatCategoryLabel, formatEventStatusLabel, formatTimestamp } from '../lib/eventStatus';
import { STUDIO_IMAGES } from '../data/starterCatalog';
import { EngineerAvatar } from '../components/EngineerAvatar';

interface FeedViewProps {
  posts: FeedPost[];
  projects: ProjectItem[];
  events: OpportunityEvent[];
  engineers: EngineerProfile[];
  followingUids: Set<string>;
  connectedUids: Set<string>;
  bookmarkedIds: Set<string>;
  onRefreshPosts: () => Promise<void>;
  onToggleBookmark: (targetType: 'post', targetId: string, title: string, subtitle?: string) => Promise<void>;
  onOpenProject: (projectId: string) => void;
  onOpenProfile: (uid: string) => void;
  onGoToTab: (tab: 'projects' | 'engineers' | 'opportunities') => void;
  onReport: (targetType: 'post', targetId: string, title: string) => void;
}

type FeedFilter = 'latest' | 'technical_help' | 'projects' | 'following' | 'connections' | 'achievements';

const FEED_FILTERS: { id: FeedFilter; label: string }[] = [
  { id: 'latest', label: 'Latest' },
  { id: 'technical_help', label: 'Technical Help' },
  { id: 'projects', label: 'Projects' },
  { id: 'following', label: 'Following' },
  { id: 'connections', label: 'Connections' },
  { id: 'achievements', label: 'Achievements' },
];

export function FeedView({
  posts,
  projects,
  events,
  engineers,
  followingUids,
  connectedUids,
  bookmarkedIds,
  onRefreshPosts,
  onToggleBookmark,
  onOpenProject,
  onOpenProfile,
  onGoToTab,
  onReport,
}: FeedViewProps) {
  const { user, profile, signInWithGoogle } = useAuth();
  const [filter, setFilter] = useState<FeedFilter>('latest');
  const [unsolvedOnly, setUnsolvedOnly] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [postComments, setPostComments] = useState<Record<string, CommentItem[]>>({});
  const [likedLocal, setLikedLocal] = useState<Record<string, boolean>>({});
  const [helpfulLocal, setHelpfulLocal] = useState<Record<string, boolean>>({});
  const [answerText, setAnswerText] = useState('');
  const [answerCode, setAnswerCode] = useState('');
  const [showCodeField, setShowCodeField] = useState(false);

  const engineerAvatarByUid = useMemo(() => {
    const map = new Map<string, string>();
    engineers.forEach((e) => {
      if (e.avatarUrl) map.set(e.uid, e.avatarUrl);
    });
    return map;
  }, [engineers]);

  // Load comments when expanding a post
  useEffect(() => {
    if (!expandedPostId) return;
    const post = posts.find((p) => p.id === expandedPostId);
    if (!post) return;
    if (post.isStarter) {
      setPostComments((prev) => ({
        ...prev,
        [post.id]: prev[post.id] || post.starterComments || [],
      }));
      return;
    }

    let active = true;
    async function loadComments() {
      try {
        const snap = await getDocs(
          query(collection(db, 'posts', expandedPostId!, 'comments'), orderBy('createdAt', 'asc'), limit(40)),
        );
        if (!active) return;
        setPostComments((prev) => ({
          ...prev,
          [expandedPostId!]: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommentItem, 'id'>) })),
        }));
      } catch (err) {
        console.error('Failed loading post comments:', err);
      }
    }
    loadComments();
    return () => {
      active = false;
    };
  }, [expandedPostId, posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (filter === 'technical_help') {
        if (!p.isQuestion && p.category !== 'technical_help') return false;
        if (unsolvedOnly && p.solved) return false;
      } else if (filter === 'projects') {
        if (p.kind !== 'project_announcement' && !p.projectId) return false;
      } else if (filter === 'following') {
        if (!user) return false;
        if (p.authorId !== user.uid && !followingUids.has(p.authorId)) return false;
      } else if (filter === 'connections') {
        if (!user) return false;
        if (p.authorId !== user.uid && !connectedUids.has(p.authorId)) return false;
      } else if (filter === 'achievements') {
        if (p.kind !== 'achievement' && p.category !== 'achievements') return false;
      }
      return true;
    });
  }, [posts, filter, unsolvedOnly, user, followingUids, connectedUids]);

  const handleLikePost = async (post: FeedPost) => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    const already = Boolean(likedLocal[post.id]);
    setLikedLocal((prev) => ({ ...prev, [post.id]: !already }));
    if (post.isStarter) return;

    try {
      const likeRef = doc(db, 'posts', post.id, 'likes', user.uid);
      if (already) {
        await deleteDoc(likeRef);
        await updateDoc(doc(db, 'posts', post.id), {
          likeCount: Math.max(0, post.likeCount - 1),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(likeRef, { userId: user.uid, createdAt: serverTimestamp() });
        await updateDoc(doc(db, 'posts', post.id), {
          likeCount: post.likeCount + 1,
          updatedAt: serverTimestamp(),
        });
      }
      await onRefreshPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `posts/${post.id}/likes/${user.uid}`);
    }
  };

  const handleSubmitComment = async (post: FeedPost, e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !answerText.trim()) return;
    const cid = `ans_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newItem: CommentItem = {
      id: cid,
      authorId: user.uid,
      authorUsername: profile.username,
      authorDisplayName: profile.displayName,
      body: answerText.trim().slice(0, 2000),
      codeSnippet: answerCode.trim().slice(0, 2000),
      isAnswer: post.isQuestion,
      helpfulCount: 0,
      createdAtLabel: 'Just now',
    };

    if (post.isStarter) {
      setPostComments((prev) => ({
        ...prev,
        [post.id]: [...(prev[post.id] || post.starterComments || []), newItem],
      }));
      setAnswerText('');
      setAnswerCode('');
      setShowCodeField(false);
      return;
    }

    try {
      await setDoc(doc(db, 'posts', post.id, 'comments', cid), {
        authorId: user.uid,
        authorUsername: profile.username,
        authorDisplayName: profile.displayName,
        body: newItem.body,
        codeSnippet: newItem.codeSnippet || '',
        isAnswer: post.isQuestion,
        helpfulCount: 0,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'posts', post.id), {
        commentCount: post.commentCount + 1,
        updatedAt: serverTimestamp(),
      });
      setPostComments((prev) => ({
        ...prev,
        [post.id]: [...(prev[post.id] || []), newItem],
      }));
      setAnswerText('');
      setAnswerCode('');
      setShowCodeField(false);
      onRefreshPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${post.id}/comments/${cid}`);
    }
  };

  const handleMarkHelpful = async (post: FeedPost, comment: CommentItem) => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    if (helpfulLocal[comment.id]) return;
    setHelpfulLocal((prev) => ({ ...prev, [comment.id]: true }));
    setPostComments((prev) => ({
      ...prev,
      [post.id]: (prev[post.id] || []).map((c) =>
        c.id === comment.id ? { ...c, helpfulCount: c.helpfulCount + 1 } : c,
      ),
    }));
    if (post.isStarter) return;

    try {
      await updateDoc(doc(db, 'posts', post.id, 'comments', comment.id), {
        helpfulCount: comment.helpfulCount + 1,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${post.id}/comments/${comment.id}`);
    }
  };

  const handleAcceptAnswer = async (post: FeedPost, commentId: string) => {
    if (!user || post.authorId !== user.uid || post.isStarter) return;
    try {
      await updateDoc(doc(db, 'posts', post.id), {
        solved: true,
        acceptedCommentId: commentId,
        updatedAt: serverTimestamp(),
      });
      await onRefreshPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${post.id}`);
    }
  };

  // Transparent Suggested Engineers (shared skills)
  const suggestedEngineers = useMemo(() => {
    const mySkills = new Set((profile?.skills || []).map((s) => s.toLowerCase()));
    return engineers
      .filter((e) => e.uid !== user?.uid && !connectedUids.has(e.uid))
      .map((e) => {
        const shared = (e.skills || []).filter((s) => mySkills.has(s.toLowerCase()));
        const reason =
          shared.length > 0
            ? `Shares ${shared.slice(0, 2).join(', ')}`
            : `Active in ${(e.skills || ['Robotics']).slice(0, 2).join(', ')}`;
        return { engineer: e, sharedCount: shared.length, reason };
      })
      .sort((a, b) => b.sharedCount - a.sharedCount)
      .slice(0, 3);
  }, [engineers, profile, user, connectedUids]);

  const upcomingEvents = useMemo(() => events.slice(0, 3), [events]);

  return (
    <div className="space-y-10">
      {/* Architectural Minimalist Hero Spotlight (Split 2-Column Equal Height) */}
      <section className="surface-card rounded-2xl overflow-hidden bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-engineering-grid">
            <p className="text-xs font-medium text-blue-600 mb-3">
              ZRobo Connect · Global Robotics Engineering Community
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-950 tracking-tight leading-[1.12] mb-4 max-w-xl">
              Build Together. Learn Together. Connect Globally.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mb-7">
              Publish structured robotics case studies, troubleshoot hardware with fellow student engineers, and discover
              verified international competitions.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => setShowComposer(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer shadow-[0_4px_14px_rgba(15,23,42,0.16)]"
                >
                  <Plus className="w-4 h-4" />
                  New discussion or question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer shadow-[0_4px_14px_rgba(15,23,42,0.16)]"
                >
                  Join with Google
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onGoToTab('projects')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm font-medium hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Explore projects
              </button>
            </div>
          </div>

          <div
            onClick={() => onOpenProject(projects[0]?.id || 'starter_proj_aurora')}
            className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-100 overflow-hidden cursor-pointer group"
          >
            <img
              src={projects[0]?.coverImageUrl || STUDIO_IMAGES.quadruped}
              alt={projects[0]?.title || 'Featured robotics build'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
              <p className="text-[11px] font-medium text-white/80 mb-1">
                Featured case study · {projects[0]?.ownerDisplayName || 'Nila Rahman'}
              </p>
              <p className="text-base font-semibold tracking-tight leading-snug">
                {projects[0]?.title || 'Aurora-1 Compact Carbon Quadruped'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Right Discovery Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Center Community Feed */}
        <div className="lg:col-span-8 space-y-6">
          {/* Segmented Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl overflow-x-auto max-w-full">
              {FEED_FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="feed-filter-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 bg-white rounded-lg shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>

            {filter === 'technical_help' && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={unsolvedOnly}
                  onChange={(e) => setUnsolvedOnly(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900"
                />
                Unsolved only
              </label>
            )}
          </div>

          {/* Posts Stream */}
          {filteredPosts.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <p className="text-base font-semibold text-slate-900 mb-1">
                {filter === 'following' || filter === 'connections'
                  ? 'Your network stream is quiet'
                  : 'No posts in this channel yet'}
              </p>
              <p className="text-sm text-slate-500 mb-5">
                {filter === 'following' || filter === 'connections'
                  ? 'Follow or connect with robotics engineers to see their latest build logs and questions.'
                  : 'Start a technical discussion or share your latest engineering progress.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  filter === 'following' || filter === 'connections'
                    ? onGoToTab('engineers')
                    : user
                      ? setShowComposer(true)
                      : signInWithGoogle()
                }
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                {filter === 'following' || filter === 'connections' ? 'Explore engineers' : 'Create post'}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredPosts.map((post) => {
                const isExpanded = expandedPostId === post.id;
                const isLiked = Boolean(likedLocal[post.id]);
                const isSaved = bookmarkedIds.has(`post_${post.id}`);
                const threadComments = postComments[post.id] || post.starterComments || [];

                return (
                  <motion.article
                    key={post.id}
                    layout="position"
                    className="surface-card rounded-2xl p-6 transition-shadow duration-200 hover:shadow-[0_2px_8px_rgba(15,23,42,0.05),0_14px_28px_-10px_rgba(15,23,42,0.08)]"
                  >
                    {/* Clean unboxed author & metadata header */}
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(post.authorId)}
                        className="flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <EngineerAvatar
                          src={engineerAvatarByUid.get(post.authorId)}
                          name={post.authorDisplayName}
                          size="sm"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-sm">
                            <span className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {post.authorDisplayName}
                            </span>
                            <span className="text-xs text-slate-400">@{post.authorUsername}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span className="text-blue-700 font-medium">{formatCategoryLabel(post.category)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatCategoryLabel(post.kind)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.createdAtLabel || formatTimestamp(post.createdAt)}</span>
                            {post.isQuestion && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={`font-semibold ${post.solved ? 'text-emerald-700' : 'text-amber-700'}`}
                                >
                                  {post.solved ? 'Solved' : 'Needs answer'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>

                      {user && post.authorId !== user.uid && (
                        <button
                          type="button"
                          onClick={() => onReport('post', post.id, post.title || post.body.slice(0, 60))}
                          aria-label="Report post"
                          className="p-1.5 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {post.title && (
                      <h2 className="text-lg font-bold text-slate-950 tracking-tight mb-2">{post.title}</h2>
                    )}
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-4">{post.body}</p>

                    {post.coverImageUrl && (
                      <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 mb-4">
                        <img
                          src={post.coverImageUrl}
                          alt={post.title || 'Post visual'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {post.projectId && post.projectTitle && (
                      <button
                        type="button"
                        onClick={() => onOpenProject(post.projectId!)}
                        className="w-full mb-4 p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/70 flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-[11px] font-medium text-slate-400">Linked engineering project</p>
                          <p className="text-sm font-semibold text-slate-900">{post.projectTitle}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </button>
                    )}

                    {(post.tags || []).length > 0 && (
                      <p className="text-xs text-slate-400 mb-4 font-mono">
                        {(post.tags || []).map((t) => `#${t}`).join('   ')}
                      </p>
                    )}

                    {/* Action Bar */}
                    <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => handleLikePost(post)}
                          className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer tabular-nums ${
                            isLiked ? 'text-rose-600' : 'text-slate-500 hover:text-slate-900'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-600' : ''}`} />
                          {post.likeCount + (post.isStarter && isLiked ? 1 : 0)}
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                          className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer tabular-nums"
                        >
                          {post.isQuestion ? <HelpCircle className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                          {Math.max(post.commentCount, threadComments.length)}{' '}
                          {post.isQuestion ? 'Answers' : 'Comments'}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onToggleBookmark('post', post.id, post.title || post.body.slice(0, 72), post.authorDisplayName)
                        }
                        className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                          isSaved ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-blue-600' : ''}`} />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                    </div>

                    {/* Expandable Answers / Comments Thread */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-5 pt-5 border-t border-slate-100 space-y-4">
                            {threadComments.map((c) => {
                              const isAccepted = post.acceptedCommentId === c.id;
                              return (
                                <div
                                  key={c.id}
                                  className={`p-4 rounded-xl border ${
                                    isAccepted
                                      ? 'bg-emerald-50/45 border-emerald-200/80'
                                      : 'bg-slate-50/70 border-slate-200/60'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-slate-900">{c.authorDisplayName}</span>
                                      <span className="text-slate-400">@{c.authorUsername}</span>
                                      <span className="text-slate-400">·</span>
                                      <span className="text-slate-500">
                                        {c.createdAtLabel || formatTimestamp(c.createdAt)}
                                      </span>
                                    </div>
                                    {isAccepted && (
                                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        Accepted solution
                                      </span>
                                    )}
                                  </div>

                                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{c.body}</p>

                                  {c.codeSnippet && (
                                    <pre className="mt-3 p-3.5 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
                                      <code>{c.codeSnippet}</code>
                                    </pre>
                                  )}

                                  <div className="mt-3 flex items-center gap-4 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => handleMarkHelpful(post, c)}
                                      className={`inline-flex items-center gap-1 font-medium cursor-pointer tabular-nums ${
                                        helpfulLocal[c.id]
                                          ? 'text-blue-700'
                                          : 'text-slate-500 hover:text-slate-900'
                                      }`}
                                    >
                                      <ThumbsUp className="w-3.5 h-3.5" />
                                      Helpful ({c.helpfulCount})
                                    </button>

                                    {post.isQuestion &&
                                      !post.isStarter &&
                                      user &&
                                      post.authorId === user.uid &&
                                      !isAccepted && (
                                        <button
                                          type="button"
                                          onClick={() => handleAcceptAnswer(post, c.id)}
                                          className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                                        >
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          Mark as accepted solution
                                        </button>
                                      )}
                                  </div>
                                </div>
                              );
                            })}

                            {user && profile ? (
                              <form onSubmit={(e) => handleSubmitComment(post, e)} className="space-y-2.5">
                                <textarea
                                  rows={2}
                                  value={answerText}
                                  onChange={(e) => setAnswerText(e.target.value)}
                                  placeholder={
                                    post.isQuestion
                                      ? 'Write a technical answer with clear steps...'
                                      : 'Add a comment...'
                                  }
                                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                                  required
                                />
                                {showCodeField && (
                                  <textarea
                                    rows={3}
                                    value={answerCode}
                                    onChange={(e) => setAnswerCode(e.target.value)}
                                    placeholder="Optional code snippet..."
                                    className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                                  />
                                )}
                                <div className="flex items-center justify-between">
                                  <button
                                    type="button"
                                    onClick={() => setShowCodeField((v) => !v)}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                                  >
                                    <Code2 className="w-3.5 h-3.5" />
                                    {showCodeField ? 'Hide code block' : 'Attach code snippet'}
                                  </button>
                                  <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                    {post.isQuestion ? 'Post answer' : 'Comment'}
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <button
                                type="button"
                                onClick={signInWithGoogle}
                                className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                              >
                                Sign in with Google to answer or comment
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Discovery Rail (Transparent Rules) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Suggested Engineers */}
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-950">Suggested Engineers</h3>
              <button
                type="button"
                onClick={() => onGoToTab('engineers')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {suggestedEngineers.map(({ engineer, reason }) => (
                <button
                  key={engineer.uid}
                  type="button"
                  onClick={() => onOpenProfile(engineer.uid)}
                  className="w-full py-3.5 first:pt-0 last:pb-0 flex items-start gap-3 text-left group cursor-pointer"
                >
                  <EngineerAvatar
                    src={engineer.avatarUrl}
                    name={engineer.displayName}
                    size="sm"
                    fallbackClassName="bg-slate-100 text-slate-800 group-hover:bg-slate-900 group-hover:text-white transition-colors"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                      {engineer.displayName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{engineer.headline || engineer.country}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{reason}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming Verified Opportunities */}
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-950">Upcoming Opportunities</h3>
              <button
                type="button"
                onClick={() => onGoToTab('opportunities')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Explore
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingEvents.map((ev) => {
                const derived = formatEventStatusLabel(deriveEventStatus(ev));
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onGoToTab('opportunities')}
                    className="w-full py-3.5 first:pt-0 last:pb-0 text-left group cursor-pointer"
                  >
                    <p className="text-xs text-slate-500 mb-0.5">
                      <span className={`font-medium ${derived.tone}`}>{derived.label}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{ev.format}</span>
                    </p>
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                      {ev.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{ev.organizer}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Honest Platform Transparency Note */}
          <div className="px-2 text-xs text-slate-400 leading-relaxed">
            Chronological feed · Transparent skill-overlap suggestions · Verified competition dates always link to their
            official source.
          </div>
        </aside>
      </div>

      {/* Post Composer Modal */}
      <AnimatePresence>
        {showComposer && (
          <PostComposerModal
            projects={projects}
            onClose={() => setShowComposer(false)}
            onPublished={async () => {
              setShowComposer(false);
              await onRefreshPosts();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function PostComposerModal({
  projects,
  onClose,
  onPublished,
}: {
  projects: ProjectItem[];
  onClose: () => void;
  onPublished: () => Promise<void>;
}) {
  const { user, profile } = useAuth();
  const [kind, setKind] = useState<PostKind>('question');
  const [category, setCategory] = useState<PostCategory>('technical_help');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [projectId, setProjectId] = useState('');
  const [tagsRaw, setTagsRaw] = useState('esp32, ros2');
  const [visibility, setVisibility] = useState<'public' | 'connections'>(profile?.isMinor ? 'connections' : 'public');
  const [saving, setSaving] = useState(false);

  const isQuestion = kind === 'question' || category === 'technical_help';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || body.trim().length < 2) return;
    setSaving(true);
    const postId = `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const attached = projects.find((p) => p.id === projectId);
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9-]/g, ''))
      .filter(Boolean)
      .slice(0, 10);

    try {
      await setDoc(doc(db, 'posts', postId), {
        authorId: user.uid,
        authorUsername: profile.username,
        authorDisplayName: profile.displayName,
        kind,
        category,
        title: title.trim().slice(0, 160),
        body: body.trim().slice(0, 5000),
        visibility,
        contentStatus: 'published',
        projectId: attached ? attached.id : '',
        projectTitle: attached ? attached.title.slice(0, 120) : '',
        coverImageUrl: '',
        isQuestion,
        solved: false,
        acceptedCommentId: '',
        tags,
        likeCount: 0,
        commentCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await onPublished();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${postId}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.98 }}
        className="surface-card max-w-xl w-full rounded-2xl p-6 sm:p-7"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-950">Create Community Post</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Post type</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as PostKind)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="question">Technical Question</option>
                <option value="progress_report">Progress Report</option>
                <option value="project_announcement">Project Announcement</option>
                <option value="learning_update">Learning Update</option>
                <option value="tutorial">Tutorial</option>
                <option value="achievement">Achievement</option>
                <option value="competition_experience">Competition Recap</option>
                <option value="text">General Note</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="technical_help">Technical Help</option>
                <option value="robotics">Robotics</option>
                <option value="electronics">Electronics</option>
                <option value="programming">Programming</option>
                <option value="ai">AI & Vision</option>
                <option value="mechanical">Mechanical</option>
                <option value="iot">IoT</option>
                <option value="project_updates">Project Updates</option>
                <option value="achievements">Achievements</option>
                <option value="general">General</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Audience</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as 'public' | 'connections')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="public">Public community</option>
                <option value="connections">Connections only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Headline {isQuestion ? '(required for questions)' : '(optional)'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your technical question or build milestone..."
              required={isQuestion}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Details</label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share hardware specs, symptoms, schematics context, or build learnings..."
              required
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Attach project (optional)</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish to feed'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
