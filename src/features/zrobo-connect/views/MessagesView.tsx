import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowRight,
  Flag,
  FolderKanban,
  Lock,
  MessageSquare,
  Send,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  ConnectionRecord,
  ConversationRecord,
  EngineerProfile,
  MessageRecord,
  ProjectItem,
} from '../types/connect';
import { canonicalPairKey, formatTimestamp } from '../lib/eventStatus';
import { EngineerAvatar } from '../components/EngineerAvatar';

interface MessagesViewProps {
  engineers: EngineerProfile[];
  projects: ProjectItem[];
  connections: ConnectionRecord[];
  initialTargetUid?: string | null;
  initialProjectHelp?: ProjectItem | null;
  onClearInitialIntent?: () => void;
  onOpenProject: (projectId: string) => void;
  onGoToEngineers: () => void;
  onReportConversation: (pairKey: string, snapshotText: string) => void;
}

export function MessagesView({
  engineers,
  projects,
  connections,
  initialTargetUid,
  initialProjectHelp,
  onClearInitialIntent,
  onOpenProject,
  onGoToEngineers,
  onReportConversation,
}: MessagesViewProps) {
  const { user, authReady, profile, signInWithGoogle } = useAuth();
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [activePairKey, setActivePairKey] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [attachedProjectId, setAttachedProjectId] = useState('');
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const acceptedConnections = useMemo(
    () => connections.filter((c) => c.status === 'accepted'),
    [connections],
  );

  // Subscribe to user's conversations (real-time onSnapshot!)
  useEffect(() => {
    if (!authReady || !user) {
      setConversations([]);
      return;
    }
    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.uid),
      limit(30),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConversationRecord, 'id'>) }));
        setConversations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations'),
    );
    return unsub;
  }, [authReady, user]);

  // Handle incoming "Message" or "Ask this engineer for help" intent
  useEffect(() => {
    if (!user || (!initialTargetUid && !initialProjectHelp)) return;
    const targetUid = initialProjectHelp ? initialProjectHelp.ownerId : initialTargetUid!;
    const [, , pairKey] = canonicalPairKey(user.uid, targetUid);
    const isConn = acceptedConnections.some((c) => c.id === pairKey);

    if (isConn) {
      setActivePairKey(pairKey);
      if (initialProjectHelp) {
        setAttachedProjectId(initialProjectHelp.id);
        setDraft(
          `Hi ${initialProjectHelp.ownerDisplayName}, I'm studying your project "${initialProjectHelp.title}" and have a question about the architecture:`,
        );
      }
      setErrorBanner(null);
    } else {
      setErrorBanner(
        initialProjectHelp
          ? `You must have an accepted connection with ${initialProjectHelp.ownerDisplayName} before sending direct messages. Send a connection request from the Engineers tab first.`
          : 'You need an accepted connection before starting a direct message.',
      );
    }
    onClearInitialIntent?.();
  }, [user, initialTargetUid, initialProjectHelp, acceptedConnections, onClearInitialIntent]);

  // Subscribe to active thread messages in real time
  useEffect(() => {
    if (!authReady || !user || !activePairKey) {
      setMessages([]);
      return;
    }
    const existingConv = conversations.find((c) => c.id === activePairKey);
    if (!existingConv) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'conversations', activePairKey, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MessageRecord, 'id'>) })));
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `conversations/${activePairKey}/messages`),
    );
    return unsub;
  }, [authReady, user, activePairKey, conversations]);

  const activeConnection = acceptedConnections.find((c) => c.id === activePairKey);
  const otherUid = activeConnection?.participants.find((id) => id !== user?.uid) || '';
  const otherEngineer = engineers.find((e) => e.uid === otherUid);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !activePairKey || !activeConnection || !draft.trim()) return;
    setSending(true);
    setErrorBanner(null);

    const attachedProj = projects.find((p) => p.id === attachedProjectId);
    const convRef = doc(db, 'conversations', activePairKey);
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const bodyText = draft.trim().slice(0, 4000);

    try {
      const existingConv = conversations.find((c) => c.id === activePairKey);
      if (!existingConv) {
        await setDoc(convRef, {
          pairKey: activePairKey,
          participants: activeConnection.participants,
          lastMessageText: bodyText.slice(0, 300),
          lastSenderId: user.uid,
          closed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(convRef, {
          lastMessageText: bodyText.slice(0, 300),
          lastSenderId: user.uid,
          updatedAt: serverTimestamp(),
        });
      }

      await setDoc(doc(db, 'conversations', activePairKey, 'messages', msgId), {
        senderId: user.uid,
        body: bodyText,
        sharedProjectId: attachedProj ? attachedProj.id : '',
        sharedProjectTitle: attachedProj ? attachedProj.title.slice(0, 120) : '',
        deleted: false,
        createdAt: serverTimestamp(),
      });

      // Notify recipient
      if (otherUid) {
        const nid = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'notifications', nid), {
          recipientId: otherUid,
          actorId: user.uid,
          actorName: profile.displayName,
          type: 'new_message',
          title: `New message from ${profile.displayName}`,
          body: bodyText.slice(0, 140),
          targetType: 'conversation',
          targetId: activePairKey,
          read: false,
          createdAt: serverTimestamp(),
        });
      }

      setDraft('');
      setAttachedProjectId('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `conversations/${activePairKey}/messages/${msgId}`);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteOwnMessage = async (msg: MessageRecord) => {
    if (!user || !activePairKey || msg.senderId !== user.uid || msg.deleted) return;
    try {
      await updateDoc(doc(db, 'conversations', activePairKey, 'messages', msg.id), {
        deleted: true,
        body: 'Message deleted',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `conversations/${activePairKey}/messages/${msg.id}`);
    }
  };

  if (!user) {
    return (
      <div className="surface-card rounded-2xl p-12 text-center max-w-xl mx-auto">
        <Lock className="w-9 h-9 text-slate-300 mx-auto mb-4" />
        <h1 className="text-xl font-bold text-slate-950 mb-2">Connection-Gated Direct Messaging</h1>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
          Sign in with your Google-verified account to exchange real-time technical messages and project links with your
          accepted robotics connections.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">Direct Messages</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time 1-to-1 conversations strictly between accepted connections.
          </p>
        </div>
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-slate-400" />
          Only conversation participants can read messages, except when reported for safety review.
        </p>
      </div>

      {errorBanner && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3">
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={onGoToEngineers}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 text-white font-medium cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Find engineer
          </button>
        </div>
      )}

      <div className="surface-card rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
        {/* Left Conversation / Connected Peers Rail */}
        <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-100 flex flex-col">
          <div className="p-4 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-900">
              Connected Engineers ({acceptedConnections.length})
            </p>
          </div>

          {acceptedConnections.length === 0 ? (
            <div className="p-6 text-center my-auto">
              <MessageSquare className="w-7 h-7 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-900 mb-1">No connections yet</p>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                To prevent spam and protect young learners, direct messaging requires a mutual connection.
              </p>
              <button
                type="button"
                onClick={onGoToEngineers}
                className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                Explore engineers
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-y-auto">
              {acceptedConnections.map((conn) => {
                const peerId = conn.participants.find((id) => id !== user.uid) || '';
                const peer = engineers.find((e) => e.uid === peerId);
                const conv = conversations.find((c) => c.id === conn.id);
                const selected = activePairKey === conn.id;

                return (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => setActivePairKey(conn.id)}
                    className={`w-full p-4 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      selected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <EngineerAvatar
                      src={peer?.avatarUrl}
                      name={peer?.displayName || 'EN'}
                      size="md"
                      fallbackClassName={selected ? 'bg-white text-slate-950' : 'bg-slate-100 text-slate-800'}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate">{peer?.displayName || peerId}</p>
                      <p
                        className={`text-xs truncate ${
                          selected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {conv?.lastMessageText || 'Start a technical conversation'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Live Thread Pane */}
        <div className="md:col-span-8 flex flex-col bg-white">
          {!activePairKey || !activeConnection ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="w-8 h-8 text-slate-200 mb-3" />
              <p className="text-sm font-semibold text-slate-900 mb-1">Select a connected engineer</p>
              <p className="text-xs text-slate-500 max-w-xs">
                Real-time messages and project reference cards sync instantaneously via Firestore.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <EngineerAvatar
                    src={otherEngineer?.avatarUrl}
                    name={otherEngineer?.displayName || otherUid}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-950">{otherEngineer?.displayName || otherUid}</p>
                    <p className="text-xs text-slate-500">
                      {otherEngineer ? `@${otherEngineer.username} · Connected` : 'Connected member'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const snapshot = messages
                      .slice(-10)
                      .map((m) => `[${m.senderId === user.uid ? 'Reporter' : 'Peer'}]: ${m.body}`)
                      .join('\n');
                    onReportConversation(activePairKey, snapshot || 'Empty conversation');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report thread
                </button>
              </div>

              {/* First-contact Safety Banner (§9.7) */}
              <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-100 text-[11px] text-slate-500">
                Safety reminder: Never share passwords, home addresses, or private phone numbers in direct messages.
              </div>

              {/* Message List */}
              <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[380px]">
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No messages yet. Introduce your build or attach a project card below.
                  </p>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === user.uid;
                    return (
                      <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            m.deleted
                              ? 'bg-slate-50 border border-slate-200 text-slate-400 italic'
                              : mine
                                ? 'bg-slate-950 text-white'
                                : 'bg-slate-100 text-slate-900'
                          }`}
                        >
                          {m.sharedProjectId && m.sharedProjectTitle && !m.deleted && (
                            <button
                              type="button"
                              onClick={() => onOpenProject(m.sharedProjectId!)}
                              className={`w-full mb-2.5 p-2.5 rounded-xl text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                                mine
                                  ? 'bg-white/10 hover:bg-white/15 text-white'
                                  : 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/80'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 truncate font-medium">
                                <FolderKanban className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{m.sharedProjectTitle}</span>
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            </button>
                          )}
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                        </div>

                        <div className="flex items-center gap-2 mt-1 px-1 text-[11px] text-slate-400">
                          <span>{formatTimestamp(m.createdAt, 'Sending...')}</span>
                          {mine && !m.deleted && (
                            <button
                              type="button"
                              onClick={() => handleDeleteOwnMessage(m)}
                              className="hover:text-rose-600 transition-colors cursor-pointer"
                              title="Delete message"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form onSubmit={handleSend} className="p-4 border-t border-slate-100 space-y-2.5 bg-white">
                <div className="flex items-center gap-2">
                  <select
                    value={attachedProjectId}
                    onChange={(e) => setAttachedProjectId(e.target.value)}
                    className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 max-w-[240px]"
                  >
                    <option value="">Attach project card (optional)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (draft.trim() && !sending) handleSend(e);
                      }
                    }}
                    placeholder="Write a message (Enter to send, Shift+Enter for new line)..."
                    className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
