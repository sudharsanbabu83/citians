export const ROLES = ['STUDENT', 'HOD', 'ADMIN', 'COMPETITIONS_ADMIN', 'SUPER_ADMIN'] as const;
export type Role = (typeof ROLES)[number];


export const EVENT_TYPES = ['EVENT', 'HACKATHON', 'WORKSHOP', 'MEETUP'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_STATUSES = ['DRAFT', 'PENDING_ADMIN_REVIEW', 'PUBLISHED', 'REJECTED', 'CANCELLED', 'COMPLETED'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const EVENT_APPROVAL_MODES = ['AUTO', 'MANUAL'] as const;
export type EventApprovalMode = (typeof EVENT_APPROVAL_MODES)[number];

export const EVENT_REGISTRATION_STATUSES = [
  'REGISTERED',
  'PENDING',
  'WAITLISTED',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
  'ATTENDED',
] as const;
export type EventRegistrationStatus = (typeof EVENT_REGISTRATION_STATUSES)[number];

export const EVENT_ANNOUNCEMENT_PRIORITIES = ['NORMAL', 'IMPORTANT', 'URGENT'] as const;
export type EventAnnouncementPriority = (typeof EVENT_ANNOUNCEMENT_PRIORITIES)[number];

export const EVENT_ANNOUNCEMENT_AUDIENCES = ['APPROVED', 'WAITLISTED', 'ALL_REGISTERED', 'CHECKED_IN'] as const;
export type EventAnnouncementAudience = (typeof EVENT_ANNOUNCEMENT_AUDIENCES)[number];

export const COMPETITION_PLATFORMS = [
  'DEVPOST',
  'HACKEREARTH',
  'UNSTOP',
  'HACKATHON_COM',
  'CODECHEF',
  'CODEFORCES',
  'OTHER',
] as const;
export type CompetitionPlatform = (typeof COMPETITION_PLATFORMS)[number];

export const COMPETITION_MODES = ['ONLINE', 'OFFLINE', 'HYBRID'] as const;
export type CompetitionMode = (typeof COMPETITION_MODES)[number];

export const COMPETITION_STATUSES = ['DRAFT', 'PUBLISHED', 'CANCELLED'] as const;
export type CompetitionStatus = (typeof COMPETITION_STATUSES)[number];

export const CLIENT_ERROR_FEATURES = [
  'APP_STARTUP',
  'AUTH',
  'EVENTS',
  'EVENT_REGISTRATION',
  'EVENT_TICKET',
  'EVENT_BROADCAST',
  'DOUBTS',
  'COMPETITIONS',
  'NOTIFICATIONS',
  'UNKNOWN',
] as const;
export type ClientErrorFeature = (typeof CLIENT_ERROR_FEATURES)[number];

export const CLIENT_ERROR_SEVERITIES = ['WARNING', 'ERROR', 'FATAL'] as const;
export type ClientErrorSeverity = (typeof CLIENT_ERROR_SEVERITIES)[number];

export const NOTIFICATION_TYPES = [
  'EVENT_REGISTRATION_CONFIRMED',
  'EVENT_REGISTRATION_CANCELLED',
  'EVENT_REGISTRATION_PENDING',
  'EVENT_REGISTRATION_WAITLISTED',
  'EVENT_WAITLIST_PROMOTED',
  'EVENT_REGISTRATION_APPROVED',
  'EVENT_REGISTRATION_REJECTED',
  'EVENT_ATTENDANCE_CONFIRMED',
  'EVENT_CANCELLED',
  'EVENT_ANNOUNCEMENT',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];


export const COLLECTIONS = {
  USERS: 'users',
  STUDENTS: 'students',
  HODS: 'hods',
  DEPARTMENTS: 'departments',
  NOTIFICATIONS: 'notifications',
  DEVICE_TOKENS: 'deviceTokens',
  AUDIT_LOGS: 'auditLogs',
  EVENTS: 'events',
  EVENT_REGISTRATIONS: 'eventRegistrations',
  EVENT_ANNOUNCEMENTS: 'eventAnnouncements',
  EVENT_ANNOUNCEMENT_RECEIPTS: 'eventAnnouncementReceipts',
  COMPETITIONS: 'competitions',
  USER_SESSIONS: 'userSessions',
  CLIENT_ERROR_REPORTS: 'clientErrorReports',
  SYSTEM: 'system',
  OPENING_SPOTLIGHTS: 'openingSpotlights',
  CODING_QUESTIONS: 'codingQuestions',
  CODING_QUESTION_COMMENTS: 'codingQuestionComments',
  CODING_QUESTION_FLAGS: 'codingQuestionFlags',
  NETWORK_PROFILES: 'networkProfiles',
  CONNECTION_REQUESTS: 'connectionRequests',
  CONNECTIONS: 'connections',
  BLOCKED_USERS: 'blockedUsers',
  PROFILE_REPORTS: 'profileReports',
  NETWORK_CONVERSATIONS: 'networkConversations',
  NETWORK_MESSAGES: 'networkMessages',
  NETWORK_POSTS: 'networkPosts',
  NETWORK_POST_COMMENTS: 'networkPostComments',
  NETWORK_POST_FLAGS: 'networkPostFlags',
  VIDEO_POSTS: 'videoPosts',
  SAVED_VIDEOS: 'savedVideos',
} as const;

/** Device lease, renewed by the foreground heartbeat every 45 seconds.
 * Separate from the 30-day saved login: abandoned devices must not lock out users.
 */
export const USER_SESSION_MAX_INACTIVE_MS = 5 * 60 * 1000;

export const ACTIVE_USER_SESSION_MESSAGE =
  'Another app session was active recently. Sign out there, or close it and try again in 5 minutes.';


export const AUDIT_ACTIONS = {
  EVENT_CREATED: 'EVENT_CREATED',
  EVENT_APPROVED: 'EVENT_APPROVED',
  EVENT_REJECTED: 'EVENT_REJECTED',
  EVENT_UPDATED: 'EVENT_UPDATED',
  EVENT_CANCELLED: 'EVENT_CANCELLED',
  EVENT_REGISTERED: 'EVENT_REGISTERED',
  EVENT_UNREGISTERED: 'EVENT_UNREGISTERED',
  EVENT_REGISTRATION_APPROVED: 'EVENT_REGISTRATION_APPROVED',
  EVENT_REGISTRATION_REJECTED: 'EVENT_REGISTRATION_REJECTED',
  EVENT_ATTENDANCE_CONFIRMED: 'EVENT_ATTENDANCE_CONFIRMED',
  EVENT_ANNOUNCEMENT_PUBLISHED: 'EVENT_ANNOUNCEMENT_PUBLISHED',
  COMPETITION_CREATED: 'COMPETITION_CREATED',
  COMPETITION_UPDATED: 'COMPETITION_UPDATED',
  COMPETITION_CANCELLED: 'COMPETITION_CANCELLED',
  USER_ACCOUNT_STATUS_CHANGED: 'USER_ACCOUNT_STATUS_CHANGED',
  STUDENT_ACCOUNT_DELETED: 'STUDENT_ACCOUNT_DELETED',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

/** CIT Chennai — only @citchennai.net emails may sign in to Citians. */
export const COLLEGE_EMAIL_DOMAIN = 'citchennai.net';

/** Public handle — letters, numbers, underscores (3–24 chars). */
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 24;
export const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;

export function normalizeUsername(username: string): string {
  return username.trim();
}

export function usernameKey(username: string): string {
  return normalizeUsername(username).toLowerCase();
}

export function getPublicDisplayName(user: { username?: string; name: string }): string {
  const handle = user.username?.trim();
  return handle || user.name;
}

export function isCollegeEmail(email: string, domain = COLLEGE_EMAIL_DOMAIN): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex === -1) return false;
  return normalized.slice(atIndex + 1) === domain.toLowerCase();
}

export * from './firebase';
