import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flag, X, CheckCircle2 } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { ReportReason, ReportTargetType } from '../types/connect';

interface ReportModalProps {
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  snapshotText?: string;
  onClose: () => void;
}

const REASONS: { value: ReportReason; label: string; urgent?: boolean }[] = [
  { value: 'minor_safety', label: 'Youth / minor safety concern (Urgent)', urgent: true },
  { value: 'self_harm', label: 'Self-harm or imminent safety risk (Urgent)', urgent: true },
  { value: 'harassment', label: 'Harassment or abusive behavior' },
  { value: 'dangerous_content', label: 'Hazardous hardware / unsafe build instructions' },
  { value: 'copyright', label: 'Attribution or copyright violation' },
  { value: 'spam', label: 'Spam or misleading links' },
  { value: 'impersonation', label: 'Impersonation' },
  { value: 'privacy', label: 'Personal contact or private data exposure' },
  { value: 'other', label: 'Other guideline issue' },
];

export function ReportModal({
  targetType,
  targetId,
  targetTitle,
  snapshotText,
  onClose,
}: ReportModalProps) {
  const { user } = useAuth();
  const [reason, setReason] = useState<ReportReason>('spam');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const isUrgent = reason === 'minor_safety' || reason === 'self_harm' || reason === 'sexual_content';
    const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      await setDoc(doc(db, 'reports', reportId), {
        reporterId: user.uid,
        targetType,
        targetId: targetId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
        reason,
        details: details.trim().slice(0, 1000),
        priority: isUrgent ? 'urgent' : 'normal',
        status: 'open',
        snapshotText: (snapshotText || targetTitle).slice(0, 2000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="surface-card max-w-md w-full rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-slate-900 font-semibold">
            <Flag className="w-4 h-4 text-rose-600" />
            Report {targetType}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900 mb-1">Report submitted</h3>
            <p className="text-sm text-slate-500 mb-5">
              Thank you for keeping ZRobo Connect safe. Moderators review urgent safety reports with priority.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-500">
              Reporting: <span className="font-medium text-slate-800">{targetTitle}</span>
            </p>

            {targetType === 'message' && (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-xl p-3">
                Staff cannot browse private conversations. Submitting this report attaches an immutable evidence
                snapshot solely for moderation review.
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:border-slate-900 focus:outline-none"
              >
                {REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Additional context (optional)</label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share helpful details for our safety team..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit report'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
