import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Ban,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  Flag,
  Info,
  MessageSquare,
  Search,
  ShieldCheck,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  ConnectionPolicy,
  ConnectionRecord,
  EducationLevel,
  EngineerProfile,
  ProfileVisibility,
  ProjectItem,
} from '../types/connect';
import { canonicalPairKey, formatCategoryLabel, safeExternalUrl } from '../lib/eventStatus';
import { EngineerAvatar } from '../components/EngineerAvatar';

interface EngineersViewProps {
  engineers: EngineerProfile[];
  projects: ProjectItem[];
  connections: ConnectionRecord[];
  followingUids: Set<string>;
  blockedUids: Set<string>;
  onRefreshNetwork: () => Promise<void>;
  onOpenProject: (projectId: string) => void;
  onStartMessage: (targetProfile: EngineerProfile) => void;
  onReport: (targetType: 'user', targetId: string, title: string) => void;
  selectedProfileUid: string | null;
  onSelectProfileUid: (uid: string | null) => void;
}

export function EngineersView({
  engineers,
  projects,
  connections,
  followingUids,
  blockedUids,
  onRefreshNetwork,
  onOpenProject,
  onStartMessage,
  onReport,
  selectedProfileUid,
  onSelectProfileUid,
}: EngineersViewProps) {
  const { user, profile: myProfile, signInWithGoogle, updateOwnProfile } = useAuth();
  const [tab, setTab] = useState<'explore' | 'connections' | 'requests'>('explore');
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [previewAsGuest, setPreviewAsGuest] = useState(false);
  const [connectNoteModal, setConnectNoteModal] = useState<EngineerProfile | null>(null);
  const [connectNote, setConnectNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  const allSkills = useMemo(() => {
    const counts = new Map<string, number>();
    engineers.forEach((e) => {
      (e.skills || []).forEach((s) => counts.set(s, (counts.get(s) || 0) + 1));
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([s]) => s);
  }, [engineers]);

  const getConnectionWith = (otherUid: string): ConnectionRecord | undefined => {
    if (!user) return undefined;
    const [, , pairKey] = canonicalPairKey(user.uid, otherUid);
    return connections.find((c) => c.id === pairKey);
  };

  const handleToggleFollow = async (target: EngineerProfile) => {
    if (!user || !myProfile) {
      signInWithGoogle();
      return;
    }
    if (target.isStarter) {
      notify(`Follow recorded locally for preview profile @${target.username}.`);
      return;
    }
    const fid = `${user.uid}_${target.uid}`;
    const ref = doc(db, 'follows', fid);
    try {
      if (followingUids.has(target.uid)) {
        await deleteDoc(ref);
        notify(`Unfollowed @${target.username}`);
      } else {
        await setDoc(ref, {
          followerId: user.uid,
          followeeId: target.uid,
          status: 'accepted',
          createdAt: serverTimestamp(),
        });
        // In-app notification
        const nid = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'notifications', nid), {
          recipientId: target.uid,
          actorId: user.uid,
          actorName: myProfile.displayName,
          type: 'new_follower',
          title: 'New follower',
          body: `${myProfile.displayName} (@${myProfile.username}) started following you.`,
          targetType: 'user',
          targetId: user.uid,
          read: false,
          createdAt: serverTimestamp(),
        });
        notify(`Following @${target.username}`);
      }
      await onRefreshNetwork();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `follows/${fid}`);
    }
  };

  const handleSendConnectionRequest = async (target: EngineerProfile, note: string) => {
    if (!user || !myProfile) {
      signInWithGoogle();
      return;
    }
    if (target.isStarter) {
      notify(`Connect with live signed-in ZRobo members to exchange real-time messages.`);
      setConnectNoteModal(null);
      return;
    }
    // Minor safeguard check (§8.3)
    if (myProfile.isMinor !== target.isMinor) {
      notify('Youth safety policy prevents adult-to-minor connection requests.');
      setConnectNoteModal(null);
      return;
    }
    const [low, high, pairKey] = canonicalPairKey(user.uid, target.uid);
    const existing = getConnectionWith(target.uid);
    const ref = doc(db, 'connections', pairKey);

    try {
      if (!existing) {
        await setDoc(ref, {
          userLowId: low,
          userHighId: high,
          requesterId: user.uid,
          participants: [low, high],
          status: 'pending',
          note: note.trim().slice(0, 300),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (existing.status === 'pending' && existing.requesterId !== user.uid) {
        // Mutual request auto-accepts (§8.3)
        await updateDoc(ref, { status: 'accepted', updatedAt: serverTimestamp() });
      } else if (existing.status === 'cancelled' || existing.status === 'rejected' || existing.status === 'removed') {
        await updateDoc(ref, {
          requesterId: user.uid,
          status: 'pending',
          note: note.trim().slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      }

      const nid = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'notifications', nid), {
        recipientId: target.uid,
        actorId: user.uid,
        actorName: myProfile.displayName,
        type: 'connection_request_received',
        title: 'New connection request',
        body: `${myProfile.displayName} wants to connect with you on ZRobo Connect.`,
        targetType: 'connection',
        targetId: pairKey,
        read: false,
        createdAt: serverTimestamp(),
      });

      setConnectNoteModal(null);
      setConnectNote('');
      notify(`Connection request sent to @${target.username}`);
      await onRefreshNetwork();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `connections/${pairKey}`);
    }
  };

  const handleTransitionConnection = async (
    conn: ConnectionRecord,
    nextStatus: 'accepted' | 'rejected' | 'cancelled' | 'removed',
  ) => {
    if (!user || !myProfile) return;
    try {
      await updateDoc(doc(db, 'connections', conn.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === 'accepted') {
        const nid = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'notifications', nid), {
          recipientId: conn.requesterId,
          actorId: user.uid,
          actorName: myProfile.displayName,
          type: 'connection_request_accepted',
          title: 'Connection accepted',
          body: `${myProfile.displayName} accepted your connection request. You can now message each other.`,
          targetType: 'connection',
          targetId: conn.id,
          read: false,
          createdAt: serverTimestamp(),
        });
      }
      notify(`Connection ${nextStatus}.`);
      await onRefreshNetwork();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `connections/${conn.id}`);
    }
  };

  const handleBlockUser = async (target: EngineerProfile) => {
    if (!user || target.isStarter) return;
    const bid = `${user.uid}_${target.uid}`;
    try {
      await setDoc(doc(db, 'blocks', bid), {
        blockerId: user.uid,
        blockedId: target.uid,
        createdAt: serverTimestamp(),
      });
      const existingConn = getConnectionWith(target.uid);
      if (existingConn && existingConn.status === 'accepted') {
        await updateDoc(doc(db, 'connections', existingConn.id), {
          status: 'removed',
          updatedAt: serverTimestamp(),
        });
      }
      notify(`Blocked @${target.username}. Shared network edges removed.`);
      onSelectProfileUid(null);
      await onRefreshNetwork();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `blocks/${bid}`);
    }
  };

  const visibleEngineers = useMemo(() => {
    return engineers.filter((e) => {
      if (blockedUids.has(e.uid)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${e.displayName} ${e.username} ${e.headline || ''} ${e.country} ${(e.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (skillFilter) {
        const has = (e.skills || []).some((s) => s.toLowerCase() === skillFilter.toLowerCase());
        if (!has) return false;
      }
      return true;
    });
  }, [engineers, blockedUids, search, skillFilter]);

  const acceptedConnections = useMemo(
    () => connections.filter((c) => c.status === 'accepted'),
    [connections],
  );

  const pendingRequests = useMemo(
    () => connections.filter((c) => c.status === 'pending'),
    [connections],
  );

  // Selected Profile Full View
  const activeProfile = useMemo(() => {
    if (!selectedProfileUid) return null;
    if (myProfile && selectedProfileUid === myProfile.uid) return myProfile;
    return engineers.find((e) => e.uid === selectedProfileUid) || null;
  }, [selectedProfileUid, myProfile, engineers]);

  useEffect(() => {
    setPreviewAsGuest(false);
  }, [selectedProfileUid]);

  if (activeProfile) {
    const isOwn = Boolean(user && activeProfile.uid === user.uid);
    const conn = getConnectionWith(activeProfile.uid);
    const isConnected = conn?.status === 'accepted';
    const isPending = conn?.status === 'pending';
    const isFollowing = followingUids.has(activeProfile.uid);
    const authoredProjects = projects.filter((p) => p.ownerId === activeProfile.uid);
    const safeGithub = safeExternalUrl(activeProfile.githubUrl);
    const safeWeb = safeExternalUrl(activeProfile.websiteUrl);
    const hideBecauseGuestPreview = isOwn && previewAsGuest && activeProfile.profileVisibility !== 'public';

    return (
      <motion.div
        key={activeProfile.uid}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectProfileUid(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to engineers
          </button>

          {isOwn && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewAsGuest((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  previewAsGuest
                    ? 'border-blue-300 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                {previewAsGuest ? 'Viewing as guest' : 'Preview as guest'}
              </button>
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit profile & privacy
              </button>
            </div>
          )}
        </div>

        {feedback && (
          <div className="p-3 rounded-xl bg-slate-900 text-white text-xs font-medium">{feedback}</div>
        )}

        {hideBecauseGuestPreview ? (
          <div className="surface-card rounded-2xl p-12 text-center">
            <ShieldCheck className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-950 mb-1">Hidden from guests</h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Your profile visibility is set to <strong>{activeProfile.profileVisibility}</strong>. Unauthenticated
              visitors receive a 404 and cannot inspect your details.
            </p>
          </div>
        ) : (
          <div className="surface-card rounded-2xl overflow-hidden">
            {/* Minimalist architectural header banner */}
            <div className="h-28 bg-engineering-grid border-b border-slate-100 relative" />

            <div className="px-6 sm:px-10 pb-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 mb-6">
                <EngineerAvatar
                  src={activeProfile.avatarUrl}
                  name={activeProfile.displayName}
                  size="xl"
                  className="ring-4 ring-white shadow-md"
                />

                {!isOwn && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(activeProfile)}
                      className={`px-4 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        isFollowing
                          ? 'border-slate-300 bg-slate-100 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>

                    {isConnected ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onStartMessage(activeProfile)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Message
                        </button>
                        <button
                          type="button"
                          onClick={() => conn && handleTransitionConnection(conn, 'removed')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </>
                    ) : isPending && conn ? (
                      conn.requesterId === user?.uid ? (
                        <button
                          type="button"
                          onClick={() => handleTransitionConnection(conn, 'cancelled')}
                          className="px-4 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium cursor-pointer"
                        >
                          Request pending (Cancel)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleTransitionConnection(conn, 'accepted')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept connection
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!user) {
                            signInWithGoogle();
                            return;
                          }
                          setConnectNoteModal(activeProfile);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        Connect
                      </button>
                    )}

                    {user && !activeProfile.isStarter && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleBlockUser(activeProfile)}
                          title="Block user"
                          className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onReport('user', activeProfile.uid, `@${activeProfile.username}`)}
                          title="Report user"
                          className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="mb-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                    {activeProfile.displayName}
                  </h1>
                  <span
                    title="This account signed in with a Google account that has a verified email address. It does not verify identity or qualifications."
                    className="inline-flex items-center gap-1 text-xs text-slate-500 cursor-help"
                  >
                    <Info className="w-3.5 h-3.5 text-blue-600" />
                    Google-verified member
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                  <span className="font-mono">@{activeProfile.username}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProfile.country}</span>
                  {activeProfile.school && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeProfile.school} (self-reported)</span>
                    </>
                  )}
                  {activeProfile.educationLevel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatCategoryLabel(activeProfile.educationLevel)}</span>
                    </>
                  )}
                </div>

                {activeProfile.headline && (
                  <p className="text-base text-slate-700 font-medium mt-3">{activeProfile.headline}</p>
                )}
                {activeProfile.bio && (
                  <p className="text-sm text-slate-600 leading-relaxed max-w-2xl mt-2">{activeProfile.bio}</p>
                )}
              </div>

              {/* Clean Tabular Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-slate-100 mb-8">
                <div>
                  <p className="text-xs text-slate-500">Published projects</p>
                  <p className="text-xl font-bold text-slate-950 tabular-nums mt-0.5">{authoredProjects.length}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Followers</p>
                  <p className="text-xl font-bold text-slate-950 tabular-nums mt-0.5">{activeProfile.followerCount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Connections</p>
                  <p className="text-xl font-bold text-slate-950 tabular-nums mt-0.5">{activeProfile.connectionCount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Helped engineers</p>
                  <p className="text-xl font-bold text-slate-950 tabular-nums mt-0.5">{activeProfile.helpedCount}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <h2 className="text-base font-bold text-slate-950">Engineering Portfolio</h2>
                  {authoredProjects.length === 0 ? (
                    <p className="text-sm text-slate-500">No published projects on this profile yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {authoredProjects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onOpenProject(p.id)}
                          className="text-left p-4 rounded-xl border border-slate-200/80 hover:border-slate-300 bg-white transition-all cursor-pointer group"
                        >
                          <p className="text-xs text-blue-700 font-medium mb-1">{formatCategoryLabel(p.category)}</p>
                          <p className="text-sm font-bold text-slate-950 group-hover:text-blue-700 transition-colors mb-1">
                            {p.title}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-2">{p.shortDescription}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <aside className="space-y-6 lg:border-l lg:border-slate-100 lg:pl-8">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-2">Technical Skills</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {(activeProfile.skills || []).length > 0
                        ? (activeProfile.skills || []).join('  ·  ')
                        : 'No skills listed'}
                    </p>
                  </div>

                  {(safeGithub || safeWeb) && (
                    <div className="pt-4 border-t border-slate-100 space-y-2">
                      <h3 className="text-xs font-semibold text-slate-900">External Links</h3>
                      {safeGithub && (
                        <a
                          href={safeGithub}
                          target="_blank"
                          rel="noopener noreferrer nofollow ugc"
                          className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          GitHub Profile
                        </a>
                      )}
                      {safeWeb && (
                        <a
                          href={safeWeb}
                          target="_blank"
                          rel="noopener noreferrer nofollow ugc"
                          className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Personal Website
                        </a>
                      )}
                    </div>
                  )}

                  {isOwn && (
                    <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                      <p className="font-semibold text-slate-800">Active Privacy Posture</p>
                      <p>Profile visibility: {activeProfile.profileVisibility}</p>
                      <p>Searchable: {activeProfile.searchable ? 'Yes' : 'Members only'}</p>
                      <p>Connection requests: {formatCategoryLabel(activeProfile.allowConnectionRequestsFrom)}</p>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </div>
        )}

        <AnimatePresence>
          {showEditModal && isOwn && (
            <EditProfileModal
              profile={activeProfile}
              onClose={() => setShowEditModal(false)}
              onSave={async (patch) => {
                await updateOwnProfile(patch);
                setShowEditModal(false);
                notify('Profile and privacy settings saved.');
              }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">Engineers & Network</h1>
          <p className="text-sm text-slate-500 mt-1">
            Follow builders for public updates or connect mutually to unlock private direct messaging.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl self-start">
          {[
            { id: 'explore', label: 'Explore' },
            { id: 'connections', label: `Connections (${acceptedConnections.length})` },
            { id: 'requests', label: `Pending (${pendingRequests.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.id ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="eng-tab-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 bg-white rounded-lg shadow-sm"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-slate-900 text-white text-xs font-medium">{feedback}</div>
      )}

      {tab === 'explore' && (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSkillFilter('')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  skillFilter === '' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                All skills
              </button>
              {allSkills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSkillFilter(skillFilter === sk ? '' : sk)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    skillFilter === sk ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, @handle, country..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleEngineers.map((eng) => {
              const isOwn = user?.uid === eng.uid;
              const conn = getConnectionWith(eng.uid);
              const isConnected = conn?.status === 'accepted';
              const isPending = conn?.status === 'pending';
              const isFollowing = followingUids.has(eng.uid);

              return (
                <article
                  key={eng.uid}
                  className="surface-card surface-card-hover rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <button
                        type="button"
                        onClick={() => onSelectProfileUid(eng.uid)}
                        className="flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <EngineerAvatar src={eng.avatarUrl} name={eng.displayName} size="lg" />
                        <div className="min-w-0">
                          <h2 className="text-base font-bold text-slate-950 group-hover:text-blue-600 transition-colors truncate">
                            {eng.displayName}
                          </h2>
                          <p className="text-xs text-slate-500 truncate">
                            @{eng.username} · {eng.country}
                          </p>
                        </div>
                      </button>
                    </div>

                    {eng.headline && (
                      <p className="text-sm text-slate-700 leading-snug mb-3 line-clamp-2">{eng.headline}</p>
                    )}

                    <p className="text-xs text-slate-500 leading-relaxed mb-5 line-clamp-2">
                      {(eng.skills || []).slice(0, 5).join('  ·  ')}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {eng.projectCount} projects · {eng.helpedCount} helped
                    </span>

                    {!isOwn ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleFollow(eng)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            isFollowing
                              ? 'border-slate-300 bg-slate-100 text-slate-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                        {isConnected ? (
                          <button
                            type="button"
                            onClick={() => onStartMessage(eng)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-950 text-white hover:bg-slate-800 cursor-pointer"
                          >
                            Message
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (!user) {
                                signInWithGoogle();
                                return;
                              }
                              if (isPending && conn && conn.requesterId !== user.uid) {
                                handleTransitionConnection(conn, 'accepted');
                              } else if (!isPending) {
                                setConnectNoteModal(eng);
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-950 text-white hover:bg-slate-800 cursor-pointer"
                          >
                            {isPending
                              ? conn?.requesterId === user?.uid
                                ? 'Pending'
                                : 'Accept'
                              : 'Connect'}
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectProfileUid(eng.uid)}
                        className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                      >
                        Your profile
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === 'connections' && (
        <div className="surface-card rounded-2xl p-6">
          {!user ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600 mb-4">Sign in with Google to view and manage your connections.</p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          ) : acceptedConnections.length === 0 ? (
            <div className="py-10 text-center">
              <UserCheck className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-900 mb-1">No accepted connections yet</p>
              <p className="text-xs text-slate-500">
                Send a connection request from Explore to unlock direct messaging and collaboration.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {acceptedConnections.map((c) => {
                const otherUid = c.participants.find((id) => id !== user.uid) || '';
                const other = engineers.find((e) => e.uid === otherUid);
                return (
                  <div key={c.id} className="py-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectProfileUid(otherUid)}
                      className="flex items-center gap-3 text-left group cursor-pointer"
                    >
                      <EngineerAvatar src={other?.avatarUrl} name={other?.displayName || otherUid} size="md" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                          {other?.displayName || otherUid}
                        </p>
                        <p className="text-xs text-slate-500">
                          {other ? `@${other.username} · ${other.country}` : 'Connected member'}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                      {other && (
                        <button
                          type="button"
                          onClick={() => onStartMessage(other)}
                          className="px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                        >
                          Message
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleTransitionConnection(c, 'removed')}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 hover:text-rose-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'requests' && (
        <div className="surface-card rounded-2xl p-6">
          {pendingRequests.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No pending connection requests.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingRequests.map((c) => {
                const isIncoming = c.requesterId !== user?.uid;
                const otherUid = c.participants.find((id) => id !== user?.uid) || '';
                const other = engineers.find((e) => e.uid === otherUid);
                return (
                  <div key={c.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <EngineerAvatar src={other?.avatarUrl} name={other?.displayName || otherUid} size="md" />
                      <div>
                        <p className="text-xs text-slate-400 mb-0.5">
                          {isIncoming ? 'Incoming request' : 'Outgoing request'}
                        </p>
                        <p className="text-sm font-semibold text-slate-900">{other?.displayName || otherUid}</p>
                        {c.note && <p className="text-xs text-slate-600 mt-1 italic">&ldquo;{c.note}&rdquo;</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isIncoming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleTransitionConnection(c, 'accepted')}
                            className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTransitionConnection(c, 'rejected')}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleTransitionConnection(c, 'cancelled')}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel request
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Connection Request Note Modal */}
      <AnimatePresence>
        {connectNoteModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="surface-card max-w-md w-full rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-950">
                  Connect with {connectNoteModal.displayName}
                </h3>
                <button
                  type="button"
                  onClick={() => setConnectNoteModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Add a brief note introducing your engineering interests or project question (optional, max 300 chars).
              </p>
              <textarea
                rows={3}
                maxLength={300}
                value={connectNote}
                onChange={(e) => setConnectNote(e.target.value)}
                placeholder="Hi! Loved your robotics work and would like to connect."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none mb-4"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConnectNoteModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSendConnectionRequest(connectNoteModal, connectNote)}
                  className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                >
                  Send request
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Edit Own Profile & Privacy Modal
// ---------------------------------------------------------------------------
function EditProfileModal({
  profile,
  onClose,
  onSave,
}: {
  profile: EngineerProfile;
  onClose: () => void;
  onSave: (patch: {
    displayName: string;
    headline: string;
    bio: string;
    country: string;
    school: string;
    educationLevel: EducationLevel;
    fieldOfStudy: string;
    skills: string[];
    githubUrl: string;
    websiteUrl: string;
    profileVisibility: ProfileVisibility;
    searchable: boolean;
    allowConnectionRequestsFrom: ConnectionPolicy;
  }) => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [headline, setHeadline] = useState(profile.headline || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [country, setCountry] = useState(profile.country);
  const [school, setSchool] = useState(profile.school || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(profile.educationLevel || 'undergraduate');
  const [fieldOfStudy, setFieldOfStudy] = useState(profile.fieldOfStudy || '');
  const [skillsRaw, setSkillsRaw] = useState((profile.skills || []).join(', '));
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl || '');
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl || '');
  const [profileVisibility, setProfileVisibility] = useState<ProfileVisibility>(profile.profileVisibility);
  const [searchable, setSearchable] = useState(profile.searchable);
  const [allowConnectionRequestsFrom, setAllowConnectionRequestsFrom] = useState<ConnectionPolicy>(
    profile.allowConnectionRequestsFrom,
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        displayName,
        headline,
        bio,
        country,
        school,
        educationLevel,
        fieldOfStudy,
        skills: skillsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 20),
        githubUrl,
        websiteUrl,
        profileVisibility,
        searchable,
        allowConnectionRequestsFrom,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        className="surface-card max-w-xl w-full rounded-2xl p-6 sm:p-8 my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-950">Edit Profile & Privacy</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Display name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">School / University</label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Education level</label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="lower_secondary">Middle school</option>
                <option value="upper_secondary">High school</option>
                <option value="diploma">Diploma</option>
                <option value="undergraduate">Undergraduate</option>
                <option value="postgraduate">Postgraduate</option>
                <option value="self_taught">Self-taught</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Field of study</label>
              <input
                type="text"
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Skills (comma separated)</label>
            <input
              type="text"
              value={skillsRaw}
              onChange={(e) => setSkillsRaw(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">GitHub URL (https://)</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Website URL (https://)</label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          {/* Privacy Controls */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900">Privacy Controls</h3>
            {profile.isMinor && (
              <p className="text-xs text-blue-700 bg-blue-50 rounded-xl p-2.5">
                Minor safety rules lock public visibility and open connection requests on accounts under 18.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Who can see your profile?</label>
                <select
                  value={profileVisibility}
                  onChange={(e) => setProfileVisibility(e.target.value as ProfileVisibility)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  {!profile.isMinor && <option value="public">Public (guests & members)</option>}
                  <option value="members">Signed-in members only</option>
                  <option value="private">Private (only you)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Who can send connection requests?</label>
                <select
                  value={allowConnectionRequestsFrom}
                  onChange={(e) => setAllowConnectionRequestsFrom(e.target.value as ConnectionPolicy)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  {!profile.isMinor && <option value="everyone">Everyone</option>}
                  <option value="followers">Followers</option>
                  <option value="mutual_connections">Mutual connections</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>
            </div>
            {!profile.isMinor && (
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" checked={searchable} onChange={(e) => setSearchable(e.target.checked)} />
                Appear in public engineer search results
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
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
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
