"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.USERNAME_PATTERN = exports.USERNAME_MAX_LENGTH = exports.USERNAME_MIN_LENGTH = exports.COLLEGE_EMAIL_DOMAIN = exports.AUDIT_ACTIONS = exports.ACTIVE_USER_SESSION_MESSAGE = exports.USER_SESSION_MAX_INACTIVE_MS = exports.COLLECTIONS = exports.NOTIFICATION_TYPES = exports.CLIENT_ERROR_SEVERITIES = exports.CLIENT_ERROR_FEATURES = exports.COMPETITION_STATUSES = exports.COMPETITION_MODES = exports.COMPETITION_PLATFORMS = exports.EVENT_ANNOUNCEMENT_AUDIENCES = exports.EVENT_ANNOUNCEMENT_PRIORITIES = exports.EVENT_REGISTRATION_STATUSES = exports.EVENT_APPROVAL_MODES = exports.EVENT_STATUSES = exports.EVENT_TYPES = exports.ROLES = void 0;
exports.normalizeUsername = normalizeUsername;
exports.usernameKey = usernameKey;
exports.getPublicDisplayName = getPublicDisplayName;
exports.isCollegeEmail = isCollegeEmail;
exports.ROLES = ['STUDENT', 'HOD', 'ADMIN', 'COMPETITIONS_ADMIN', 'SUPER_ADMIN'];
exports.EVENT_TYPES = ['EVENT', 'HACKATHON', 'WORKSHOP', 'MEETUP'];
exports.EVENT_STATUSES = ['DRAFT', 'PENDING_ADMIN_REVIEW', 'PUBLISHED', 'REJECTED', 'CANCELLED', 'COMPLETED'];
exports.EVENT_APPROVAL_MODES = ['AUTO', 'MANUAL'];
exports.EVENT_REGISTRATION_STATUSES = [
    'REGISTERED',
    'PENDING',
    'WAITLISTED',
    'APPROVED',
    'REJECTED',
    'CANCELLED',
    'ATTENDED',
];
exports.EVENT_ANNOUNCEMENT_PRIORITIES = ['NORMAL', 'IMPORTANT', 'URGENT'];
exports.EVENT_ANNOUNCEMENT_AUDIENCES = ['APPROVED', 'WAITLISTED', 'ALL_REGISTERED', 'CHECKED_IN'];
exports.COMPETITION_PLATFORMS = [
    'DEVPOST',
    'HACKEREARTH',
    'UNSTOP',
    'HACKATHON_COM',
    'CODECHEF',
    'CODEFORCES',
    'OTHER',
];
exports.COMPETITION_MODES = ['ONLINE', 'OFFLINE', 'HYBRID'];
exports.COMPETITION_STATUSES = ['DRAFT', 'PUBLISHED', 'CANCELLED'];
exports.CLIENT_ERROR_FEATURES = [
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
];
exports.CLIENT_ERROR_SEVERITIES = ['WARNING', 'ERROR', 'FATAL'];
exports.NOTIFICATION_TYPES = [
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
];
exports.COLLECTIONS = {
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
};
/** Max time another device can stay "logged in" without activity before a new login is allowed. */
exports.USER_SESSION_MAX_INACTIVE_MS = 30 * 24 * 60 * 60 * 1000;
exports.ACTIVE_USER_SESSION_MESSAGE = 'This account is already logged in on another device. Please log out from that device first.';
exports.AUDIT_ACTIONS = {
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
};
/** CIT Chennai — only @citchennai.net emails may sign in to Citians. */
exports.COLLEGE_EMAIL_DOMAIN = 'citchennai.net';
/** Public handle — letters, numbers, underscores (3–24 chars). */
exports.USERNAME_MIN_LENGTH = 3;
exports.USERNAME_MAX_LENGTH = 24;
exports.USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;
function normalizeUsername(username) {
    return username.trim();
}
function usernameKey(username) {
    return normalizeUsername(username).toLowerCase();
}
function getPublicDisplayName(user) {
    const handle = user.username?.trim();
    return handle || user.name;
}
function isCollegeEmail(email, domain = exports.COLLEGE_EMAIL_DOMAIN) {
    const normalized = email.trim().toLowerCase();
    const atIndex = normalized.lastIndexOf('@');
    if (atIndex === -1)
        return false;
    return normalized.slice(atIndex + 1) === domain.toLowerCase();
}
__exportStar(require("./firebase"), exports);
//# sourceMappingURL=index.js.map