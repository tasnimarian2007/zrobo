import React, { useState, useEffect, useCallback } from 'react';
import {
  Check,
  Database,
  FileCheck,
  Flag,
  History,
  Plus,
  Shield,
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
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  AuditLogRecord,
  EventCategory,
  EventFormat,
  ReportRecord,
  SubmissionRecord,
} from '../types/connect';
import { formatCategoryLabel, formatTimestamp, slugify } from '../lib/eventStatus';
import { STARTER_ARTICLES, STARTER_EVENTS, STUDIO_IMAGES } from '../data/starterCatalog';

interface AdminViewProps {
  totalMembers: number;
  totalProjects: number;
  totalPosts: number;
  totalEvents: number;
  onRefreshGlobalData: () => Promise<void>;
}

export function AdminView({
  totalMembers,
  totalProjects,
  totalPosts,
  totalEvents,
  onRefreshGlobalData,
}: AdminViewProps) {
  const { user, isAdmin } = useAuth();
  const [section, setSection] = useState<'overview' | 'submissions' | 'reports' | 'publish' | 'audit'>('overview');
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});

  // Publish Event Form
  const [evTitle, setEvTitle] = useState('');
  const [evOrg, setEvOrg] = useState('');
  const [evCategory, setEvCategory] = useState<EventCategory>('robotics_competition');
  const [evFormat, setEvFormat] = useState<EventFormat>('hybrid');
  const [evCountry, setEvCountry] = useState('Global');
  const [evStarts, setEvStarts] = useState('');
  const [evDeadline, setEvDeadline] = useState('');
  const [evSourceUrl, setEvSourceUrl] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [busy, setBusy] = useState(false);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const writeAudit = useCallback(
    async (action: string, targetType: string, targetId: string, reason = '') => {
      if (!user) return;
      const logId = `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'audit_logs', logId), {
          actorId: user.uid,
          actorEmail: user.email || '',
          action,
          targetType,
          targetId: targetId.slice(0, 128),
          reason: reason.slice(0, 500),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Audit log write failed:', err);
      }
    },
    [user],
  );

  const loadAdminQueues = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [subSnap, repSnap, audSnap] = await Promise.all([
        getDocs(query(collection(db, 'submissions'), orderBy('createdAt', 'desc'), limit(40))),
        getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(40))),
        getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(40))),
      ]);
      setSubmissions(subSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubmissionRecord, 'id'>) })));
      // Sort urgent reports to top (§13.3)
      const repList = repSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ReportRecord, 'id'>) }))
        .sort((a, b) => Number(b.priority === 'urgent') - Number(a.priority === 'urgent'));
      setReports(repList);
      setAuditLogs(audSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogRecord, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_queues');
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAdminQueues();
  }, [loadAdminQueues]);

  if (!isAdmin || !user) {
    return (
      <div className="surface-card rounded-2xl p-12 text-center max-w-md mx-auto">
        <Shield className="w-8 h-8 text-slate-300 mx-auto mb-3" />
        <h1 className="text-lg font-bold text-slate-950 mb-1">Staff access required</h1>
        <p className="text-sm text-slate-500">
          This moderation and operations console is restricted to verified ZRobo Connect administrators.
        </p>
      </div>
    );
  }

  const handleSubmissionAction = async (
    sub: SubmissionRecord,
    action: 'publish' | 'changes_requested' | 'rejected',
  ) => {
    setBusy(true);
    const reason = rejectReason[sub.id]?.trim() || (action === 'rejected' ? 'Unable to verify official source.' : '');
    try {
      if (action === 'publish') {
        const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'events', eventId), {
          slug: slugify(sub.title),
          title: sub.title,
          organizer: sub.organizer || 'Official Organizer',
          shortDescription: sub.description.slice(0, 280),
          description: sub.description,
          category: sub.type === 'hackathon' ? 'robotics_hackathon' : sub.type === 'workshop' ? 'workshop' : 'robotics_competition',
          country: sub.country || 'Global',
          region: 'Global',
          city: '',
          format: sub.format || 'hybrid',
          startsAt: sub.startsAt || '',
          endsAt: '',
          timezone: 'UTC',
          registrationOpensAt: '',
          registrationDeadline: sub.registrationDeadline || '',
          registrationStatusOverride: '',
          eligibilityText: 'Verify full eligibility details on the official organizer site.',
          participation: 'both',
          registrationUrl: sub.officialSourceUrl,
          officialSourceUrl: sub.officialSourceUrl,
          coverImageUrl: STUDIO_IMAGES.arena,
          publicationStatus: 'published',
          verificationStatus: 'verified',
          lastVerifiedAt: new Date().toISOString().slice(0, 10),
          isPinned: false,
          isCancelled: false,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'submissions', sub.id), {
          status: 'published',
          reviewerId: user.uid,
          updatedAt: serverTimestamp(),
        });
        await writeAudit('submission.published', 'submission', sub.id, `Published event ${eventId}`);
      } else {
        await updateDoc(doc(db, 'submissions', sub.id), {
          status: action,
          rejectionReason: reason.slice(0, 500),
          reviewerId: user.uid,
          updatedAt: serverTimestamp(),
        });
        await writeAudit(`submission.${action}`, 'submission', sub.id, reason);
      }

      // Notify submitter
      if (sub.submitterId !== user.uid) {
        const nid = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'notifications', nid), {
          recipientId: sub.submitterId,
          actorId: user.uid,
          actorName: 'ZRobo Editorial',
          type: `submission_${action}`,
          title: `Submission ${formatCategoryLabel(action)}`,
          body: `Your submission "${sub.title}" was marked ${formatCategoryLabel(action)}.`,
          targetType: 'submission',
          targetId: sub.id,
          read: false,
          createdAt: serverTimestamp(),
        });
      }

      flash(`Submission marked ${formatCategoryLabel(action)} and audit logged.`);
      await Promise.all([loadAdminQueues(), onRefreshGlobalData()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `submissions/${sub.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleReportStatus = async (rep: ReportRecord, nextStatus: 'actioned' | 'dismissed') => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'reports', rep.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await writeAudit(`report.${nextStatus}`, rep.targetType, rep.targetId, `Report ${rep.id} (${rep.reason})`);
      flash(`Report ${nextStatus} and logged to immutable audit trail.`);
      await loadAdminQueues();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reports/${rep.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handlePublishOfficialEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evSourceUrl.startsWith('https://')) return;
    setBusy(true);
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'events', eventId), {
        slug: slugify(evTitle),
        title: evTitle.trim().slice(0, 160),
        organizer: evOrg.trim().slice(0, 120) || 'Official Organizer',
        shortDescription: evDesc.trim().slice(0, 280),
        description: evDesc.trim().slice(0, 4000),
        category: evCategory,
        country: evCountry.trim().slice(0, 64),
        region: 'Global',
        city: '',
        format: evFormat,
        startsAt: evStarts ? new Date(evStarts).toISOString() : '',
        endsAt: '',
        timezone: 'UTC',
        registrationOpensAt: '',
        registrationDeadline: evDeadline ? new Date(evDeadline).toISOString() : '',
        registrationStatusOverride: '',
        eligibilityText: 'Refer to the official source URL for eligibility requirements.',
        participation: 'both',
        registrationUrl: evSourceUrl.trim(),
        officialSourceUrl: evSourceUrl.trim(),
        coverImageUrl: STUDIO_IMAGES.arena,
        publicationStatus: 'published',
        verificationStatus: 'verified',
        lastVerifiedAt: new Date().toISOString().slice(0, 10),
        isPinned: false,
        isCancelled: false,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await writeAudit('event.created', 'event', eventId, evTitle.trim());
      setEvTitle('');
      setEvOrg('');
      setEvDesc('');
      setEvSourceUrl('');
      setEvStarts('');
      setEvDeadline('');
      flash('Verified event published to Robo Opportunities.');
      await Promise.all([loadAdminQueues(), onRefreshGlobalData()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `events/${eventId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedStarterOpportunities = async () => {
    setBusy(true);
    try {
      const batch = writeBatch(db);
      STARTER_EVENTS.forEach((ev) => {
        const { isStarter: _s, id, ...rest } = ev;
        batch.set(doc(db, 'events', id), {
          ...rest,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      STARTER_ARTICLES.forEach((art) => {
        const { isStarter: _s, publishedLabel: _p, id, ...rest } = art;
        batch.set(doc(db, 'articles', id), {
          ...rest,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      await writeAudit('seed.opportunities', 'system', 'starter_opportunities', 'Seeded 6 verified events & articles');
      flash('Seeded 4 verified competitions and 2 editorial guides into Firestore.');
      await Promise.all([loadAdminQueues(), onRefreshGlobalData()]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'events');
    } finally {
      setBusy(false);
    }
  };

  const openReports = reports.filter((r) => r.status === 'open');
  const pendingSubs = submissions.filter((s) => s.status === 'pending_review' || s.status === 'under_review');

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-600 mb-1">ZRobo Staff Operations</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">Admin & Moderation Console</h1>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSeedStarterOpportunities}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 hover:border-slate-300 cursor-pointer"
        >
          <Database className="w-3.5 h-3.5 text-blue-600" />
          Persist starter opportunities to Firestore
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-slate-900 text-white text-xs font-medium">{statusMsg}</div>
      )}

      {/* Section Switcher */}
      <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl overflow-x-auto max-w-full self-start">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'submissions', label: `Submissions (${pendingSubs.length})` },
          { id: 'reports', label: `Safety Reports (${openReports.length})` },
          { id: 'publish', label: 'Publish Event' },
          { id: 'audit', label: `Audit Logs (${auditLogs.length})` },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id as typeof section)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              section === s.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {section === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Active engineer profiles', value: totalMembers },
            { label: 'Published projects', value: totalProjects },
            { label: 'Community discussions', value: totalPosts },
            { label: 'Verified opportunities', value: totalEvents },
          ].map((m) => (
            <div key={m.label} className="surface-card rounded-2xl p-6">
              <p className="text-xs text-slate-500">{m.label}</p>
              <p className="text-3xl font-bold text-slate-950 tabular-nums mt-2">{m.value}</p>
            </div>
          ))}
        </div>
      )}

      {section === 'submissions' && (
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-blue-600" />
            Member Opportunity Submissions
          </h2>
          {submissions.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">No member submissions in the queue.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {submissions.map((s) => (
                <div key={s.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      <strong className="text-blue-700">{formatCategoryLabel(s.status)}</strong> ·{' '}
                      {formatCategoryLabel(s.type)} · Submitted by @{s.submitterUsername}
                    </span>
                    <span>{formatTimestamp(s.createdAt)}</span>
                  </div>
                  <p className="text-base font-bold text-slate-950">{s.title}</p>
                  <p className="text-sm text-slate-600">{s.description}</p>
                  <a
                    href={s.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-blue-600 hover:underline block"
                  >
                    Official source: {s.officialSourceUrl}
                  </a>

                  {s.status !== 'published' && s.status !== 'rejected' && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <input
                        type="text"
                        value={rejectReason[s.id] || ''}
                        onChange={(e) => setRejectReason((prev) => ({ ...prev, [s.id]: e.target.value }))}
                        placeholder="Reviewer note or rejection reason..."
                        className="flex-1 min-w-[200px] px-3 py-2 text-xs rounded-xl border border-slate-200"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSubmissionAction(s, 'publish')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve & publish
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSubmissionAction(s, 'changes_requested')}
                        className="px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium cursor-pointer"
                      >
                        Request changes
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSubmissionAction(s, 'rejected')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-medium hover:bg-rose-50 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'reports' && (
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
            <Flag className="w-4 h-4 text-rose-600" />
            Safety & Moderation Reports (Urgent Prioritized)
          </h2>
          {reports.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">No safety reports filed.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reports.map((r) => (
                <div key={r.id} className="py-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold ${
                          r.priority === 'urgent' ? 'text-rose-700' : 'text-slate-600'
                        }`}
                      >
                        {r.priority === 'urgent' ? 'URGENT PRIORITY' : 'Normal priority'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-700 font-medium">{formatCategoryLabel(r.reason)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">
                        {r.targetType} / {r.targetId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-blue-700 font-medium">{formatCategoryLabel(r.status)}</span>
                    </div>
                    <span className="text-slate-400">{formatTimestamp(r.createdAt)}</span>
                  </div>

                  {r.details && <p className="text-sm text-slate-700">{r.details}</p>}
                  {r.snapshotText && (
                    <pre className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 whitespace-pre-wrap font-mono">
                      Evidence snapshot:{'\n'}
                      {r.snapshotText}
                    </pre>
                  )}

                  {r.status === 'open' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReportStatus(r, 'actioned')}
                        className="px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
                      >
                        Mark actioned
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReportStatus(r, 'dismissed')}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'publish' && (
        <form onSubmit={handlePublishOfficialEvent} className="surface-card rounded-2xl p-6 max-w-2xl space-y-4">
          <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            Publish Verified Opportunity Event
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Event title</label>
              <input
                type="text"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Organizer</label>
              <input
                type="text"
                value={evOrg}
                onChange={(e) => setEvOrg(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="robotics_competition">Robotics Competition</option>
                <option value="robotics_hackathon">Robotics Hackathon</option>
                <option value="university_competition">University Competition</option>
                <option value="workshop">Workshop</option>
                <option value="engineering_conference">Engineering Conference</option>
                <option value="scholarship">Scholarship</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Format</label>
              <select
                value={evFormat}
                onChange={(e) => setEvFormat(e.target.value as EventFormat)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="offline">In-person</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
              <input
                type="text"
                value={evCountry}
                onChange={(e) => setEvCountry(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Official source URL (https:// required)</label>
            <input
              type="url"
              value={evSourceUrl}
              onChange={(e) => setEvSourceUrl(e.target.value)}
              required
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Event start date (optional)</label>
              <input
                type="date"
                value={evStarts}
                onChange={(e) => setEvStarts(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Registration deadline (optional)</label>
              <input
                type="date"
                value={evDeadline}
                onChange={(e) => setEvDeadline(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
          >
            {busy ? 'Publishing...' : 'Publish verified event'}
          </button>
        </form>
      )}

      {section === 'audit' && (
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
            <History className="w-4 h-4 text-slate-600" />
            Immutable Administrative Audit Trail
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">No staff audit entries recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4 font-medium">Action</th>
                    <th className="py-2.5 pr-4 font-medium">Target</th>
                    <th className="py-2.5 pr-4 font-medium">Reason / Notes</th>
                    <th className="py-2.5 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 pr-4 font-mono font-medium text-slate-900">{log.action}</td>
                      <td className="py-3 pr-4 font-mono text-slate-600">
                        {log.targetType}/{log.targetId}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{log.reason || '—'}</td>
                      <td className="py-3 text-right text-slate-400 tabular-nums">
                        {formatTimestamp(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
