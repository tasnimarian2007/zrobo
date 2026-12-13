import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Pin,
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
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  EditorialArticle,
  EventFormat,
  OpportunityEvent,
  SubmissionRecord,
  createSubmissionSchema,
} from '../types/connect';
import {
  daysUntil,
  deriveEventStatus,
  formatCategoryLabel,
  formatEventStatusLabel,
  formatTimestamp,
  getHostLabel,
  safeExternalUrl,
} from '../lib/eventStatus';

interface OpportunitiesViewProps {
  events: OpportunityEvent[];
  articles: EditorialArticle[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (targetType: 'event', targetId: string, title: string, subtitle?: string) => Promise<void>;
}

export function OpportunitiesView({
  events,
  articles,
  bookmarkedIds,
  onToggleBookmark,
}: OpportunitiesViewProps) {
  const { user, profile, signInWithGoogle } = useAuth();
  const [subTab, setSubTab] = useState<'events' | 'editorial' | 'submissions'>('events');
  const [formatFilter, setFormatFilter] = useState<'all' | EventFormat>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'registration_open' | 'upcoming'>('all');
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<EditorialArticle | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [mySubmissions, setMySubmissions] = useState<SubmissionRecord[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  const loadMySubmissions = async () => {
    if (!user) return;
    setLoadingSubs(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'submissions'), where('submitterId', '==', user.uid), limit(30)),
      );
      setMySubmissions(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubmissionRecord, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'submissions');
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    if (subTab === 'submissions' && user) {
      loadMySubmissions();
    }
  }, [subTab, user]);

  const filteredEvents = useMemo(() => {
    return events
      .filter((ev) => {
        if (formatFilter !== 'all' && ev.format !== formatFilter) return false;
        const derived = deriveEventStatus(ev);
        if (statusFilter !== 'all' && derived !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${ev.title} ${ev.organizer} ${ev.country || ''} ${ev.city || ''} ${ev.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [events, formatFilter, statusFilter, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">Robo Opportunities</h1>
          <p className="text-sm text-slate-500 mt-1">
            Staff-verified robotics competitions, conferences, and editorial guides with direct official sources.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              signInWithGoogle();
              return;
            }
            setShowSubmitModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-medium hover:bg-slate-800 shrink-0 cursor-pointer shadow-[0_2px_10px_rgba(15,23,42,0.12)]"
        >
          <Plus className="w-4 h-4" />
          Submit an opportunity
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
          {[
            { id: 'events', label: `Events & Competitions (${events.length})` },
            { id: 'editorial', label: `Editorial & Guides (${articles.length})` },
            { id: 'submissions', label: 'My Submissions' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                subTab === t.id ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {subTab === t.id && (
                <motion.span
                  layoutId="opp-tab-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 bg-white rounded-lg shadow-sm"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>

        {subTab === 'events' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'all' | EventFormat)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">All formats</option>
              <option value="online">Online</option>
              <option value="offline">In-person</option>
              <option value="hybrid">Hybrid</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'registration_open' | 'upcoming')}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">All statuses</option>
              <option value="registration_open">Registration open</option>
              <option value="upcoming">Upcoming</option>
            </select>
            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search competitions..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-white rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Events Tab */}
      {subTab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((ev) => {
            const derived = deriveEventStatus(ev);
            const statusMeta = formatEventStatusLabel(derived);
            const deadlineDays = daysUntil(ev.registrationDeadline);
            const isSaved = bookmarkedIds.has(`event_${ev.id}`);
            const safeOfficial = safeExternalUrl(ev.officialSourceUrl);

            return (
              <article
                key={ev.id}
                className="surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col"
              >
                {ev.coverImageUrl && (
                  <div className="aspect-[21/9] bg-slate-100 overflow-hidden">
                    <img
                      src={ev.coverImageUrl}
                      alt={ev.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col">
                  {/* Unboxed metadata row with derived status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                      {ev.isPinned && <Pin className="w-3.5 h-3.5 text-blue-600" />}
                      <span className={`font-semibold ${statusMeta.tone}`}>{statusMeta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatCategoryLabel(ev.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatCategoryLabel(ev.format)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark('event', ev.id, ev.title, ev.organizer)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isSaved ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-900'
                      }`}
                      aria-label="Save opportunity"
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-blue-600' : ''}`} />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-slate-950 tracking-tight mb-1">{ev.title}</h2>
                  <p className="text-xs font-medium text-slate-500 mb-3">{ev.organizer}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                    {ev.shortDescription || ev.description}
                  </p>

                  {/* Real Dates & Eligibility */}
                  <div className="space-y-1.5 text-xs text-slate-600 pb-4 mb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Event dates:{' '}
                        <strong className="text-slate-900">
                          {ev.startsAt ? formatTimestamp(ev.startsAt) : 'Not announced'}
                        </strong>
                        {ev.endsAt ? ` – ${formatTimestamp(ev.endsAt)}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{[ev.city, ev.country].filter(Boolean).join(', ') || 'Global / Online'}</span>
                    </div>
                    {ev.registrationDeadline && deadlineDays !== null && deadlineDays > 0 && (
                      <div className="flex items-center gap-2 text-amber-700 font-medium tabular-nums">
                        <Globe className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Registration deadline: {formatTimestamp(ev.registrationDeadline)} ({deadlineDays} days left)
                        </span>
                      </div>
                    )}
                    {ev.eligibilityText && <p className="text-slate-500 pt-1">Eligibility: {ev.eligibilityText}</p>}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {ev.verificationStatus === 'verified' && ev.lastVerifiedAt
                        ? `Verified ${ev.lastVerifiedAt}`
                        : 'Pending verification'}
                    </span>

                    {safeOfficial && (
                      <a
                        href={safeOfficial}
                        target="_blank"
                        rel="noopener noreferrer nofollow ugc"
                        className="inline-flex items-center gap-1.5 font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        Verify on {getHostLabel(safeOfficial)}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Editorial Tab */}
      {subTab === 'editorial' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((art) => (
            <article
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="surface-card surface-card-hover rounded-2xl overflow-hidden cursor-pointer flex flex-col group"
            >
              {art.coverImageUrl && (
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img
                    src={art.coverImageUrl}
                    alt={art.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
                  <span className="font-medium text-blue-700">{formatCategoryLabel(art.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{art.authorLabel}</span>
                  {art.publishedLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{art.publishedLabel}</span>
                    </>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-950 tracking-tight mb-2 group-hover:text-blue-700 transition-colors">
                  {art.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">{art.summary}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* My Submissions Tab */}
      {subTab === 'submissions' && (
        <div className="surface-card rounded-2xl p-6">
          {!user ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600 mb-4">Sign in to suggest competitions and track review status.</p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          ) : loadingSubs ? (
            <p className="text-sm text-slate-500 py-8 text-center">Loading your submissions...</p>
          ) : mySubmissions.length === 0 ? (
            <div className="py-10 text-center">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-900 mb-1">No submissions yet</p>
              <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto">
                Know an upcoming robotics competition, hackathon, or student workshop? Submit it with an official link
                for staff verification.
              </p>
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-medium cursor-pointer"
              >
                Submit an opportunity
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {mySubmissions.map((s) => (
                <div key={s.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-blue-700">{formatCategoryLabel(s.status)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatCategoryLabel(s.type)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimestamp(s.createdAt)}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-950">{s.title}</p>
                    <p className="text-xs text-slate-500">{s.officialSourceUrl}</p>
                    {s.rejectionReason && (
                      <p className="text-xs text-rose-700 mt-1.5 bg-rose-50 px-3 py-1.5 rounded-lg inline-block">
                        Reviewer note: {s.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Editorial Article Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="surface-card max-w-2xl w-full rounded-2xl overflow-hidden my-8"
            >
              {selectedArticle.coverImageUrl && (
                <div className="aspect-[21/9] bg-slate-100 overflow-hidden">
                  <img
                    src={selectedArticle.coverImageUrl}
                    alt={selectedArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-medium text-blue-700">
                    {formatCategoryLabel(selectedArticle.category)} · {selectedArticle.authorLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight mb-4">{selectedArticle.title}</h2>
                <div className="text-sm text-slate-700 leading-7 whitespace-pre-line mb-6">{selectedArticle.body}</div>
                {safeExternalUrl(selectedArticle.sourceUrl) && (
                  <a
                    href={safeExternalUrl(selectedArticle.sourceUrl)!}
                    target="_blank"
                    rel="noopener noreferrer nofollow ugc"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Official reference source
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Member Opportunity Submission Modal */}
      <AnimatePresence>
        {showSubmitModal && user && profile && (
          <SubmitOpportunityModal
            onClose={() => setShowSubmitModal(false)}
            onSubmitted={async () => {
              setShowSubmitModal(false);
              setSubTab('submissions');
              await loadMySubmissions();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SubmitOpportunityModal({
  onClose,
  onSubmitted,
}: {
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}) {
  const { user, profile } = useAuth();
  const [type, setType] = useState<SubmissionRecord['type']>('competition');
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [description, setDescription] = useState('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState('');
  const [country, setCountry] = useState('');
  const [format, setFormat] = useState<EventFormat>('hybrid');
  const [startsAt, setStartsAt] = useState('');
  const [registrationDeadline, setRegistrationDeadline] = useState('');
  const [creditSubmitter, setCreditSubmitter] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setError(null);

    const parsed = createSubmissionSchema.safeParse({
      type,
      title,
      organizer,
      description,
      officialSourceUrl,
      country,
      format,
      startsAt,
      registrationDeadline,
      creditSubmitter,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check submission details.');
      return;
    }

    setSaving(true);
    const sid = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'submissions', sid), {
        submitterId: user.uid,
        submitterUsername: profile.username,
        type: parsed.data.type,
        status: 'pending_review',
        title: parsed.data.title,
        organizer: parsed.data.organizer || '',
        description: parsed.data.description,
        officialSourceUrl: parsed.data.officialSourceUrl,
        country: parsed.data.country || '',
        format: parsed.data.format,
        startsAt: parsed.data.startsAt || '',
        registrationDeadline: parsed.data.registrationDeadline || '',
        rejectionReason: '',
        reviewerId: '',
        creditSubmitter: parsed.data.creditSubmitter,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await onSubmitted();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `submissions/${sid}`);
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
        className="surface-card max-w-lg w-full rounded-2xl p-6 sm:p-7 my-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-medium text-blue-600">Staff-verified submission pipeline</p>
            <h2 className="text-lg font-bold text-slate-950">Submit an Opportunity</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-500 mb-4">
          Submissions remain private until an administrator verifies the official source link and publishes the listing.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as SubmissionRecord['type'])}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="competition">Competition</option>
                <option value="hackathon">Hackathon</option>
                <option value="workshop">Workshop</option>
                <option value="webinar">Webinar</option>
                <option value="robotics_news">Robotics News</option>
                <option value="event_recap">Event Recap</option>
                <option value="article">Article Pitch</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as EventFormat)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="offline">In-person</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Opportunity title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="European Rover Challenge 2027"
              required
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Organizer</label>
              <input
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="Official organization"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Country / Region</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Poland / Global"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Official source URL (required)</label>
            <input
              type="url"
              value={officialSourceUrl}
              onChange={(e) => setOfficialSourceUrl(e.target.value)}
              placeholder="https://..."
              required
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Start date (optional)</label>
              <input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Reg. deadline (optional)</label>
              <input
                type="date"
                value={registrationDeadline}
                onChange={(e) => setRegistrationDeadline(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Key eligibility criteria, tracks, and why this helps student robotics teams..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none resize-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={creditSubmitter}
              onChange={(e) => setCreditSubmitter(e.target.checked)}
            />
            Credit me (&ldquo;Suggested by @{profile?.username}&rdquo;) if published
          </label>

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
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
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {saving ? 'Submitting...' : 'Submit for review'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
