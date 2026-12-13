import { z } from 'zod';

export type EducationLevel =
  | 'primary'
  | 'lower_secondary'
  | 'upper_secondary'
  | 'diploma'
  | 'undergraduate'
  | 'postgraduate'
  | 'self_taught'
  | 'other';

export type ProfileVisibility = 'public' | 'members' | 'private';
export type ContentVisibility = 'public' | 'connections' | 'private';
export type ConnectionPolicy = 'everyone' | 'followers' | 'mutual_connections' | 'nobody';
export type ProjectCategory = 'robotics' | 'electronics' | 'programming' | 'ai_ml' | 'mechanical' | 'iot' | 'other';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'archived';
export type PostKind =
  | 'text'
  | 'project_announcement'
  | 'achievement'
  | 'question'
  | 'learning_update'
  | 'competition_experience'
  | 'tutorial'
  | 'progress_report';
export type PostCategory =
  | 'robotics'
  | 'electronics'
  | 'programming'
  | 'ai'
  | 'mechanical'
  | 'iot'
  | 'project_updates'
  | 'technical_help'
  | 'achievements'
  | 'general';
export type EventCategory =
  | 'robotics_competition'
  | 'robotics_hackathon'
  | 'ai_hackathon'
  | 'university_competition'
  | 'science_fair'
  | 'robotics_exhibition'
  | 'workshop'
  | 'webinar'
  | 'engineering_conference'
  | 'research_opportunity'
  | 'scholarship'
  | 'student_program';
export type EventFormat = 'online' | 'offline' | 'hybrid';
export type DerivedEventStatus =
  | 'upcoming'
  | 'registration_open'
  | 'registration_closed'
  | 'ongoing'
  | 'completed'
  | 'cancelled';

export type SubmissionStatus =
  | 'draft'
  | 'pending_review'
  | 'under_review'
  | 'changes_requested'
  | 'approved'
  | 'rejected'
  | 'published';

export type ReportTargetType = 'user' | 'project' | 'post' | 'comment' | 'message' | 'event' | 'article';
export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'hate'
  | 'sexual_content'
  | 'self_harm'
  | 'dangerous_content'
  | 'impersonation'
  | 'copyright'
  | 'privacy'
  | 'minor_safety'
  | 'other';

export interface EngineerProfile {
  uid: string;
  username: string;
  displayName: string;
  headline?: string;
  bio?: string;
  country: string;
  school?: string;
  educationLevel?: EducationLevel;
  fieldOfStudy?: string;
  skills?: string[];
  interests?: string[];
  avatarUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  profileVisibility: ProfileVisibility;
  isMinor: boolean;
  searchable: boolean;
  allowConnectionRequestsFrom: ConnectionPolicy;
  verifiedGoogleMember: boolean;
  projectCount: number;
  followerCount: number;
  connectionCount: number;
  helpedCount: number;
  status: 'active' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
  isStarter?: boolean;
}

export interface UserPrivate {
  uid: string;
  email: string;
  birthYear: number;
  isMinor: boolean;
  termsVersion: string;
  showOnlineStatus: boolean;
  sendReadReceipts: boolean;
  messageNotifications: 'all' | 'mentions_only' | 'off';
}

export interface ProjectItem {
  id: string;
  ownerId: string;
  ownerUsername: string;
  ownerDisplayName: string;
  slug: string;
  title: string;
  shortDescription?: string;
  category: ProjectCategory;
  difficulty: DifficultyLevel;
  status: ProjectStatus;
  visibility: ContentVisibility;
  contentStatus: 'draft' | 'published' | 'hidden' | 'removed';
  coverImageUrl?: string;
  tags?: string[];
  docsProblem?: string;
  docsObjectives?: string;
  docsArchitecture?: string;
  docsChallenges?: string;
  docsSolutions?: string;
  docsLearnings?: string;
  componentsList?: string[];
  repoUrl?: string;
  codeSnippet?: string;
  codeLanguage?: string;
  license?: string;
  allowRemix: boolean;
  acceptHelpRequests: boolean;
  remixOfProjectId?: string;
  remixOfTitle?: string;
  remixOfAuthor?: string;
  likeCount: number;
  commentCount: number;
  viewCount: number;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtLabel?: string;
  isStarter?: boolean;
}

export interface ProjectUpdateItem {
  id: string;
  authorId: string;
  title: string;
  body: string;
  createdAt?: unknown;
  createdAtLabel?: string;
}

export interface ProjectRevisionItem {
  id: string;
  versionNo: number;
  authorId: string;
  note: string;
  docsSummary?: string;
  createdAt?: unknown;
  createdAtLabel?: string;
}

export interface CommentItem {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  body: string;
  codeSnippet?: string;
  isAnswer: boolean;
  helpfulCount: number;
  createdAt?: unknown;
  createdAtLabel?: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  kind: PostKind;
  category: PostCategory;
  title?: string;
  body: string;
  visibility: 'public' | 'connections';
  contentStatus: 'published' | 'hidden' | 'removed';
  projectId?: string;
  projectTitle?: string;
  coverImageUrl?: string;
  isQuestion: boolean;
  solved: boolean;
  acceptedCommentId?: string;
  tags?: string[];
  likeCount: number;
  commentCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtLabel?: string;
  starterComments?: CommentItem[];
  isStarter?: boolean;
}

export interface ConnectionRecord {
  id: string; // pairKey
  userLowId: string;
  userHighId: string;
  requesterId: string;
  participants: string[];
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'removed';
  note?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FollowRecord {
  id: string;
  followerId: string;
  followeeId: string;
  status: 'pending' | 'accepted';
}

export interface ConversationRecord {
  id: string; // pairKey
  pairKey: string;
  participants: string[];
  lastMessageText?: string;
  lastSenderId?: string;
  closed: boolean;
  updatedAt?: unknown;
}

export interface MessageRecord {
  id: string;
  senderId: string;
  body: string;
  sharedProjectId?: string;
  sharedProjectTitle?: string;
  deleted: boolean;
  createdAt?: unknown;
}

export interface OpportunityEvent {
  id: string;
  slug: string;
  title: string;
  organizer: string;
  shortDescription?: string;
  description?: string;
  category: EventCategory;
  country?: string;
  region?: string;
  city?: string;
  format: EventFormat;
  startsAt?: string;
  endsAt?: string;
  timezone?: string;
  registrationOpensAt?: string;
  registrationDeadline?: string;
  registrationStatusOverride?: '' | 'open' | 'closed';
  eligibilityText?: string;
  participation?: 'individual' | 'team' | 'both';
  registrationUrl?: string;
  officialSourceUrl: string;
  coverImageUrl?: string;
  publicationStatus: 'draft' | 'published' | 'archived';
  verificationStatus: 'unverified' | 'verified' | 'needs_recheck';
  lastVerifiedAt?: string;
  isPinned: boolean;
  isCancelled: boolean;
  createdBy: string;
  isStarter?: boolean;
}

export interface EditorialArticle {
  id: string;
  slug: string;
  title: string;
  summary?: string;
  body: string;
  category:
    | 'competition_announcement'
    | 'robotics_news'
    | 'event_recap'
    | 'competition_results'
    | 'video_highlight'
    | 'student_interview'
    | 'documentary'
    | 'workshop_announcement'
    | 'official_notice';
  authorLabel: string;
  coverImageUrl?: string;
  sourceUrl?: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  createdBy: string;
  publishedLabel?: string;
  isStarter?: boolean;
}

export interface SubmissionRecord {
  id: string;
  submitterId: string;
  submitterUsername: string;
  type: 'competition' | 'hackathon' | 'workshop' | 'webinar' | 'robotics_news' | 'event_recap' | 'article' | 'other';
  status: SubmissionStatus;
  title: string;
  organizer?: string;
  description: string;
  officialSourceUrl: string;
  country?: string;
  format?: EventFormat;
  startsAt?: string;
  registrationDeadline?: string;
  rejectionReason?: string;
  reviewerId?: string;
  creditSubmitter: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  targetType: 'project' | 'post' | 'event';
  targetId: string;
  title: string;
  subtitle?: string;
}

export interface NotificationRecord {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  type: string;
  title: string;
  body: string;
  targetType?: string;
  targetId?: string;
  read: boolean;
  createdAt?: unknown;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string;
  priority: 'normal' | 'urgent';
  status: 'open' | 'in_review' | 'actioned' | 'dismissed';
  snapshotText?: string;
  createdAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string;
  createdAt?: unknown;
}

// ---------------------------------------------------------------------------
// Blueprint-Synchronized Zod Schemas
// ---------------------------------------------------------------------------
export const RESERVED_USERNAMES = new Set([
  'admin',
  'superadmin',
  'moderator',
  'support',
  'zrobo',
  'connect',
  'api',
  'settings',
  'help',
  'system',
  'official',
  'root',
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters.')
  .max(30, 'Username cannot exceed 30 characters.')
  .regex(/^[a-z][a-z0-9_]{2,29}$/, 'Start with a letter; use lowercase letters, numbers, or underscores.')
  .refine((u) => !RESERVED_USERNAMES.has(u), 'That username is reserved.');

export const onboardingSchema = z.object({
  username: usernameSchema,
  displayName: z.string().trim().min(1, 'Display name is required.').max(60),
  country: z.string().trim().min(2, 'Country is required.').max(64),
  birthYear: z.number().int().min(1920).max(2026),
  headline: z.string().trim().max(120).optional(),
  school: z.string().trim().max(120).optional(),
  educationLevel: z.enum([
    'primary',
    'lower_secondary',
    'upper_secondary',
    'diploma',
    'undergraduate',
    'postgraduate',
    'self_taught',
    'other',
  ]),
  skills: z.array(z.string().trim().min(1).max(40)).max(20),
  acceptTerms: z.literal(true, { message: 'You must accept the Terms, Privacy Policy, and Community Guidelines.' }),
});

export const createProjectSchema = z.object({
  title: z.string().trim().min(3, 'Title needs at least 3 characters.').max(120),
  shortDescription: z.string().trim().max(280).optional(),
  category: z.enum(['robotics', 'electronics', 'programming', 'ai_ml', 'mechanical', 'iot', 'other']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  status: z.enum(['planning', 'in_progress', 'completed', 'archived']),
  visibility: z.enum(['public', 'connections', 'private']),
  tags: z.array(z.string().trim().toLowerCase().max(32)).max(10),
  docsProblem: z.string().trim().max(3000).optional(),
  docsObjectives: z.string().trim().max(3000).optional(),
  docsArchitecture: z.string().trim().max(4000).optional(),
  docsChallenges: z.string().trim().max(3000).optional(),
  docsSolutions: z.string().trim().max(3000).optional(),
  docsLearnings: z.string().trim().max(3000).optional(),
  componentsList: z.array(z.string().trim().max(120)).max(20),
  repoUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === '' || v.startsWith('https://'), 'Repository link must start with https://')
    .optional(),
  codeSnippet: z.string().max(4000).optional(),
  codeLanguage: z.string().trim().max(30).optional(),
  license: z.string().trim().max(60).optional(),
  allowRemix: z.boolean(),
  acceptHelpRequests: z.boolean(),
});

export const createSubmissionSchema = z.object({
  type: z.enum(['competition', 'hackathon', 'workshop', 'webinar', 'robotics_news', 'event_recap', 'article', 'other']),
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(160),
  organizer: z.string().trim().max(120).optional(),
  description: z.string().trim().min(10, 'Provide at least 10 characters of context.').max(3000),
  officialSourceUrl: z
    .string()
    .trim()
    .min(8, 'An official https:// source URL is required.')
    .max(300)
    .refine((u) => u.startsWith('https://'), 'Source URL must start with https://'),
  country: z.string().trim().max(64).optional(),
  format: z.enum(['online', 'offline', 'hybrid']),
  startsAt: z.string().trim().max(40).optional(),
  registrationDeadline: z.string().trim().max(40).optional(),
  creditSubmitter: z.boolean(),
});
