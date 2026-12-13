import React from 'react';
import { Bell, Bookmark, CheckCheck, Trash2, ArrowRight } from 'lucide-react';
import { doc, updateDoc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BookmarkRecord, NotificationRecord } from '../types/connect';
import { formatCategoryLabel, formatTimestamp } from '../lib/eventStatus';

export function SavedView({
  bookmarks,
  onRemoveBookmark,
  onNavigateBookmark,
}: {
  bookmarks: BookmarkRecord[];
  onRemoveBookmark: (b: BookmarkRecord) => Promise<void>;
  onNavigateBookmark: (b: BookmarkRecord) => void;
}) {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">Saved Items</h1>
        <p className="text-sm text-slate-500 mt-1">
          Bookmarked robotics projects, technical Q&A threads, and upcoming competitions.
        </p>
      </div>

      <div className="surface-card rounded-2xl p-6">
        {bookmarks.length === 0 ? (
          <div className="py-12 text-center">
            <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-900 mb-1">No saved items yet</p>
            <p className="text-xs text-slate-500">
              Click Save on any project, discussion, or competition to build your personal reference list.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {bookmarks.map((b) => (
              <div key={b.id} className="py-4 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigateBookmark(b)}
                  className="text-left group flex-1 min-w-0 cursor-pointer"
                >
                  <p className="text-xs font-medium text-blue-700 mb-0.5">{formatCategoryLabel(b.targetType)}</p>
                  <p className="text-sm font-bold text-slate-950 group-hover:text-blue-700 truncate">{b.title}</p>
                  {b.subtitle && <p className="text-xs text-slate-500 truncate mt-0.5">{b.subtitle}</p>}
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigateBookmark(b)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    aria-label="Open item"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(b)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function NotificationsView({
  notifications,
}: {
  notifications: NotificationRecord[];
}) {
  const unread = notifications.filter((n) => !n.read);

  const handleMarkRead = async (n: NotificationRecord) => {
    if (n.read) return;
    try {
      await updateDoc(doc(db, 'notifications', n.id), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${n.id}`);
    }
  };

  const handleMarkAllRead = async () => {
    if (unread.length === 0) return;
    try {
      const batch = writeBatch(db);
      unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }));
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'notifications');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time updates for connection requests, messages, and submission reviews.
          </p>
        </div>

        {unread.length > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-slate-300 cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      <div className="surface-card rounded-2xl p-6">
        {notifications.length === 0 ? (
          <div className="py-12 text-center">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-900 mb-1">All caught up</p>
            <p className="text-xs text-slate-500">New connection requests, replies, and review updates will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => handleMarkRead(n)}
                className={`w-full py-4 text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                  n.read ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-950">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.body}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{formatTimestamp(n.createdAt, 'Just now')}</p>
                </div>
                {!n.read && <span className="text-[11px] font-semibold text-blue-600 shrink-0">Unread</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
