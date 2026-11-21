"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.codingQuestionFlagSchema = exports.codingQuestionCommentSchema = exports.createCodingQuestionInputSchema = exports.codingQuestionSchema = exports.codingQuestionDifficultySchema = exports.refreshUserSessionInputSchema = exports.claimUserSessionInputSchema = exports.userSessionSchema = exports.cancelCompetitionInputSchema = exports.updateCompetitionInputSchema = exports.createCompetitionInputSchema = exports.competitionSchema = exports.competitionStatusSchema = exports.competitionModeSchema = exports.competitionPlatformSchema = exports.acknowledgeEventAnnouncementInputSchema = exports.publishEventAnnouncementInputSchema = exports.checkInEventAttendeeInputSchema = exports.getEventTicketInputSchema = exports.approveAllEventRegistrationsInputSchema = exports.removeEventAttendeeInputSchema = exports.rejectEventRegistrationInputSchema = exports.approveEventRegistrationInputSchema = exports.unregisterFromEventInputSchema = exports.eventAnnouncementReceiptSchema = exports.eventAnnouncementSchema = exports.registerForEventInputSchema = exports.cancelEventInputSchema = exports.updateEventInputSchema = exports.createEventInputSchema = exports.eventRegistrationSchema = exports.eventSchema = exports.eventAnnouncementAudienceSchema = exports.eventAnnouncementPrioritySchema = exports.eventRegistrationStatusSchema = exports.eventApprovalModeSchema = exports.eventStatusSchema = exports.eventTypeSchema = exports.markNotificationReadInputSchema = exports.registerDeviceTokenInputSchema = exports.setupUsernameInputSchema = exports.registerStudentInputSchema = exports.provisionUserInputSchema = exports.notificationSchema = exports.departmentSchema = exports.hodSchema = exports.studentSchema = exports.userSchema = exports.roleSchema = exports.usernameSchema = void 0;
exports.reportClientErrorInputSchema = exports.releaseUserSessionInputSchema = exports.networkPostSchema = exports.networkMessageSchema = exports.networkConversationSchema = exports.profileReportSchema = exports.blockedUserSchema = exports.connectionSchema = exports.connectionRequestSchema = exports.networkProfileSchema = void 0;
const zod_1 = require("zod");
const constants_1 = require("../constants");
exports.usernameSchema = zod_1.z
    .string()
    .min(constants_1.USERNAME_MIN_LENGTH, `Username must be at least ${constants_1.USERNAME_MIN_LENGTH} characters`)
    .max(constants_1.USERNAME_MAX_LENGTH, `Username must be at most ${constants_1.USERNAME_MAX_LENGTH} characters`)
    .regex(constants_1.USERNAME_PATTERN, 'Use letters, numbers, and underscores only.');
exports.roleSchema = zod_1.z.enum(constants_1.ROLES);
exports.userSchema = zod_1.z.object({
    uid: zod_1.z.string(),
    name: zod_1.z.string().min(1),
    username: zod_1.z
        .string()
        .min(constants_1.USERNAME_MIN_LENGTH)
        .max(constants_1.USERNAME_MAX_LENGTH)
        .regex(constants_1.USERNAME_PATTERN)
        .optional(),
    usernameLower: zod_1.z.string().optional(),
    citianId: zod_1.z.string().regex(/^citian@[0-9]+$/).optional(),
    email: zod_1.z.string().email(),
    phone: zod_1.z.string().optional().default(''),
    role: exports.roleSchema,
    isActive: zod_1.z.boolean().default(true),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.studentSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    registerNumber: zod_1.z.string().min(1),
    departmentId: zod_1.z.string().min(1),
    year: zod_1.z.string().min(1),
    section: zod_1.z.string().min(1),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.hodSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    departmentId: zod_1.z.string().min(1),
    designation: zod_1.z.string().min(1),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.departmentSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    code: zod_1.z.string().min(1),
    hodId: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().default(true),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.notificationSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    title: zod_1.z.string().min(1),
    body: zod_1.z.string().min(1),
    type: zod_1.z.enum(constants_1.NOTIFICATION_TYPES),
    entityType: zod_1.z.string(),
    entityId: zod_1.z.string(),
    isRead: zod_1.z.boolean().default(false),
    createdAt: zod_1.z.unknown().optional(),
});
exports.provisionUserInputSchema = zod_1.z
    .object({
    email: zod_1.z.string().email(),
    name: zod_1.z.string().min(1),
    password: zod_1.z.string().min(6).optional(),
    phone: zod_1.z.string().optional().default(''),
    role: exports.roleSchema,
    departmentId: zod_1.z.string().optional(),
    registerNumber: zod_1.z.string().optional(),
    year: zod_1.z.string().optional(),
    section: zod_1.z.string().optional(),
    designation: zod_1.z.string().optional(),
})
    .superRefine((data, ctx) => {
    if (data.role === 'STUDENT') {
        if (!data.departmentId) {
            ctx.addIssue({ code: 'custom', message: 'Department is required for students.', path: ['departmentId'] });
        }
        if (!data.registerNumber) {
            ctx.addIssue({ code: 'custom', message: 'Register number is required.', path: ['registerNumber'] });
        }
        if (!data.year) {
            ctx.addIssue({ code: 'custom', message: 'Year is required.', path: ['year'] });
        }
        if (!data.section) {
            ctx.addIssue({ code: 'custom', message: 'Section is required.', path: ['section'] });
        }
    }
    if (data.role === 'HOD') {
        if (!data.departmentId) {
            ctx.addIssue({ code: 'custom', message: 'Department is required for HOD.', path: ['departmentId'] });
        }
        if (!data.designation) {
            ctx.addIssue({ code: 'custom', message: 'Designation is required.', path: ['designation'] });
        }
    }
});
exports.registerStudentInputSchema = zod_1.z
    .object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    username: exports.usernameSchema,
    phone: zod_1.z.string().trim().regex(/^\+?[0-9][0-9\s-]{7,17}$/, 'Enter a valid phone number.'),
    registerNumber: zod_1.z.string().min(1).max(40),
    departmentId: zod_1.z.string().min(1),
    year: zod_1.z.string().min(1).max(20),
    section: zod_1.z.string().min(1).max(20),
});
exports.setupUsernameInputSchema = zod_1.z.object({
    username: exports.usernameSchema,
});
exports.registerDeviceTokenInputSchema = zod_1.z.object({
    fcmToken: zod_1.z.string().min(1),
    platform: zod_1.z.enum(['android', 'ios', 'web']),
    deviceId: zod_1.z.string().min(1),
    appVersion: zod_1.z.string().min(1),
});
exports.markNotificationReadInputSchema = zod_1.z.object({
    notificationId: zod_1.z.string().min(1),
});
exports.eventTypeSchema = zod_1.z.enum(constants_1.EVENT_TYPES);
exports.eventStatusSchema = zod_1.z.enum(constants_1.EVENT_STATUSES);
exports.eventApprovalModeSchema = zod_1.z.enum(constants_1.EVENT_APPROVAL_MODES);
exports.eventRegistrationStatusSchema = zod_1.z.enum(constants_1.EVENT_REGISTRATION_STATUSES);
exports.eventAnnouncementPrioritySchema = zod_1.z.enum(constants_1.EVENT_ANNOUNCEMENT_PRIORITIES);
exports.eventAnnouncementAudienceSchema = zod_1.z.enum(constants_1.EVENT_ANNOUNCEMENT_AUDIENCES);
exports.eventSchema = zod_1.z.object({
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().min(1),
    posterUrl: zod_1.z.string().url().optional(),
    type: exports.eventTypeSchema,
    organizerUserId: zod_1.z.string(),
    organizerName: zod_1.z.string(),
    departmentId: zod_1.z.string().nullable(),
    venue: zod_1.z.string().min(1),
    startAt: zod_1.z.unknown(),
    endAt: zod_1.z.unknown(),
    registrationDeadline: zod_1.z.unknown(),
    maxParticipants: zod_1.z.number().int().positive().nullable(),
    registrationCount: zod_1.z.number().int().nonnegative().default(0),
    waitlistCount: zod_1.z.number().int().nonnegative().default(0),
    approvedCount: zod_1.z.number().int().nonnegative().default(0),
    approvalMode: exports.eventApprovalModeSchema.default('MANUAL'),
    status: exports.eventStatusSchema,
    approvalReason: zod_1.z.string().nullable().optional(),
    approvedBy: zod_1.z.string().optional(),
    approvedAt: zod_1.z.unknown().optional(),
    rejectedBy: zod_1.z.string().optional(),
    rejectedAt: zod_1.z.unknown().optional(),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.eventRegistrationSchema = zod_1.z.object({
    eventId: zod_1.z.string(),
    userId: zod_1.z.string(),
    studentName: zod_1.z.string(),
    registerNumber: zod_1.z.string(),
    phoneNumber: zod_1.z.string().optional().default(''),
    departmentId: zod_1.z.string(),
    eventTitle: zod_1.z.string().optional(),
    eventType: exports.eventTypeSchema.optional(),
    eventVenue: zod_1.z.string().optional(),
    eventStartAt: zod_1.z.unknown().optional(),
    status: exports.eventRegistrationStatusSchema,
    approvalReason: zod_1.z.string().nullable().optional(),
    approvedAt: zod_1.z.unknown().nullable().optional(),
    rejectedAt: zod_1.z.unknown().nullable().optional(),
    ticketToken: zod_1.z.string().nullable().optional(),
    ticketIssuedAt: zod_1.z.unknown().nullable().optional(),
    attendedAt: zod_1.z.unknown().nullable().optional(),
    checkedInByUserId: zod_1.z.string().nullable().optional(),
    registeredAt: zod_1.z.unknown().optional(),
    waitlistedAt: zod_1.z.unknown().nullable().optional(),
    promotedAt: zod_1.z.unknown().nullable().optional(),
    cancelledAt: zod_1.z.unknown().nullable().optional(),
});
exports.createEventInputSchema = zod_1.z
    .object({
    title: zod_1.z.string().min(3).max(200),
    description: zod_1.z.string().min(10).max(5000),
    posterUrl: zod_1.z.string().url().optional(),
    type: exports.eventTypeSchema,
    departmentId: zod_1.z.string().nullable().optional(),
    venue: zod_1.z.string().min(1).max(300),
    startAt: zod_1.z.string().datetime(),
    endAt: zod_1.z.string().datetime(),
    registrationDeadline: zod_1.z.string().datetime(),
    maxParticipants: zod_1.z.number().int().positive().nullable().optional(),
    approvalMode: exports.eventApprovalModeSchema.default('MANUAL'),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(40)).max(10).optional(),
})
    .superRefine((data, ctx) => {
    const start = new Date(data.startAt);
    const end = new Date(data.endAt);
    const deadline = new Date(data.registrationDeadline);
    if (end <= start) {
        ctx.addIssue({ code: 'custom', message: 'End time must be after start time.', path: ['endAt'] });
    }
    if (deadline >= start) {
        ctx.addIssue({
            code: 'custom',
            message: 'Registration deadline must be before the event starts.',
            path: ['registrationDeadline'],
        });
    }
});
exports.updateEventInputSchema = zod_1.z
    .object({
    eventId: zod_1.z.string().min(1),
    title: zod_1.z.string().min(3).max(200).optional(),
    description: zod_1.z.string().min(10).max(5000).optional(),
    posterUrl: zod_1.z.string().url().optional(),
    type: exports.eventTypeSchema.optional(),
    venue: zod_1.z.string().min(1).max(300).optional(),
    startAt: zod_1.z.string().datetime().optional(),
    endAt: zod_1.z.string().datetime().optional(),
    registrationDeadline: zod_1.z.string().datetime().optional(),
    maxParticipants: zod_1.z.number().int().positive().nullable().optional(),
    approvalMode: exports.eventApprovalModeSchema.optional(),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(40)).max(10).optional(),
})
    .refine((data) => data.title !== undefined ||
    data.description !== undefined ||
    data.posterUrl !== undefined ||
    data.type !== undefined ||
    data.venue !== undefined ||
    data.startAt !== undefined ||
    data.endAt !== undefined ||
    data.registrationDeadline !== undefined ||
    data.maxParticipants !== undefined ||
    data.approvalMode !== undefined ||
    data.tags !== undefined, { message: 'At least one field must be provided to update.' });
exports.cancelEventInputSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(3).max(500).optional(),
});
exports.registerForEventInputSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
    attendeeName: zod_1.z.string().trim().min(2, 'Enter your full name.').max(120),
    registerNumber: zod_1.z.string().trim().min(2, 'Enter your register number.').max(40),
    phoneNumber: zod_1.z
        .string()
        .trim()
        .regex(/^\+?[0-9][0-9\s-]{7,17}$/, 'Enter a valid mobile number.'),
});
exports.eventAnnouncementSchema = zod_1.z.object({
    eventId: zod_1.z.string(),
    eventTitle: zod_1.z.string(),
    organizerUserId: zod_1.z.string(),
    organizerName: zod_1.z.string(),
    message: zod_1.z.string().min(1).max(1200),
    priority: exports.eventAnnouncementPrioritySchema,
    audience: exports.eventAnnouncementAudienceSchema,
    isPinned: zod_1.z.boolean().default(false),
    recipientCount: zod_1.z.number().int().nonnegative().default(0),
    acknowledgedCount: zod_1.z.number().int().nonnegative().default(0),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.eventAnnouncementReceiptSchema = zod_1.z.object({
    announcementId: zod_1.z.string(),
    eventId: zod_1.z.string(),
    userId: zod_1.z.string(),
    isActive: zod_1.z.boolean().default(true),
    readAt: zod_1.z.unknown().nullable().optional(),
    acknowledgedAt: zod_1.z.unknown().nullable().optional(),
    createdAt: zod_1.z.unknown().optional(),
});
exports.unregisterFromEventInputSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
});
exports.approveEventRegistrationInputSchema = zod_1.z.object({
    registrationId: zod_1.z.string().min(1),
});
exports.rejectEventRegistrationInputSchema = zod_1.z.object({
    registrationId: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(3).max(500).optional(),
});
exports.removeEventAttendeeInputSchema = zod_1.z.object({
    registrationId: zod_1.z.string().min(1),
    reason: zod_1.z.string().trim().min(3).max(500).optional(),
});
exports.approveAllEventRegistrationsInputSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
});
exports.getEventTicketInputSchema = zod_1.z.object({
    eventId: zod_1.z.string().min(1),
});
exports.checkInEventAttendeeInputSchema = zod_1.z.object({
    registrationId: zod_1.z.string().min(1),
    ticketToken: zod_1.z.string().min(20).max(200),
});
exports.publishEventAnnouncementInputSchema = zod_1.z.object({
    // Optional only for backward compatibility with APKs released before
    // idempotent broadcasting; current clients always provide this value.
    requestId: zod_1.z.string().trim().min(16).max(100).regex(/^[A-Za-z0-9_-]+$/).optional(),
    eventId: zod_1.z.string().min(1),
    message: zod_1.z.string().trim().min(3, 'Write at least 3 characters.').max(1200),
    priority: exports.eventAnnouncementPrioritySchema.default('NORMAL'),
    audience: exports.eventAnnouncementAudienceSchema.default('APPROVED'),
    isPinned: zod_1.z.boolean().default(false),
});
exports.acknowledgeEventAnnouncementInputSchema = zod_1.z.object({
    announcementId: zod_1.z.string().min(1),
});
exports.competitionPlatformSchema = zod_1.z.enum(constants_1.COMPETITION_PLATFORMS);
exports.competitionModeSchema = zod_1.z.enum(constants_1.COMPETITION_MODES);
exports.competitionStatusSchema = zod_1.z.enum(constants_1.COMPETITION_STATUSES);
exports.competitionSchema = zod_1.z.object({
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().min(1),
    platform: exports.competitionPlatformSchema,
    platformLabel: zod_1.z.string().optional(),
    registrationUrl: zod_1.z.string().url(),
    mode: exports.competitionModeSchema,
    venue: zod_1.z.string().optional(),
    startAt: zod_1.z.unknown(),
    endAt: zod_1.z.unknown(),
    registrationDeadline: zod_1.z.unknown(),
    prizePool: zod_1.z.string().optional(),
    teamSize: zod_1.z.string().optional(),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
    status: exports.competitionStatusSchema,
    createdByUserId: zod_1.z.string(),
    createdByName: zod_1.z.string(),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
const competitionDateFields = {
    startAt: zod_1.z.string().datetime(),
    endAt: zod_1.z.string().datetime(),
    registrationDeadline: zod_1.z.string().datetime(),
};
function refineCompetitionDates(data, ctx) {
    const start = new Date(data.startAt);
    const end = new Date(data.endAt);
    const deadline = new Date(data.registrationDeadline);
    if (end <= start) {
        ctx.addIssue({ code: 'custom', message: 'End time must be after start time.', path: ['endAt'] });
    }
    if (deadline >= start) {
        ctx.addIssue({
            code: 'custom',
            message: 'Registration deadline must be before the competition starts.',
            path: ['registrationDeadline'],
        });
    }
}
exports.createCompetitionInputSchema = zod_1.z
    .object({
    title: zod_1.z.string().min(3).max(200),
    description: zod_1.z.string().min(10).max(5000),
    platform: exports.competitionPlatformSchema,
    platformLabel: zod_1.z.string().min(1).max(80).optional(),
    registrationUrl: zod_1.z.string().url(),
    mode: exports.competitionModeSchema,
    venue: zod_1.z.string().max(300).optional(),
    prizePool: zod_1.z.string().max(200).optional(),
    teamSize: zod_1.z.string().max(80).optional(),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(40)).max(10).optional(),
    publish: zod_1.z.boolean().optional(),
    ...competitionDateFields,
})
    .superRefine((data, ctx) => {
    refineCompetitionDates(data, ctx);
    if (data.platform === 'OTHER' && !data.platformLabel?.trim()) {
        ctx.addIssue({
            code: 'custom',
            message: 'Platform name is required when platform is Other.',
            path: ['platformLabel'],
        });
    }
    if (data.mode !== 'ONLINE' && !data.venue?.trim()) {
        ctx.addIssue({
            code: 'custom',
            message: 'Venue is required for offline or hybrid competitions.',
            path: ['venue'],
        });
    }
});
exports.updateCompetitionInputSchema = zod_1.z
    .object({
    competitionId: zod_1.z.string().min(1),
    title: zod_1.z.string().min(3).max(200).optional(),
    description: zod_1.z.string().min(10).max(5000).optional(),
    platform: exports.competitionPlatformSchema.optional(),
    platformLabel: zod_1.z.string().min(1).max(80).optional(),
    registrationUrl: zod_1.z.string().url().optional(),
    mode: exports.competitionModeSchema.optional(),
    venue: zod_1.z.string().max(300).optional(),
    prizePool: zod_1.z.string().max(200).optional(),
    teamSize: zod_1.z.string().max(80).optional(),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(40)).max(10).optional(),
    startAt: zod_1.z.string().datetime().optional(),
    endAt: zod_1.z.string().datetime().optional(),
    registrationDeadline: zod_1.z.string().datetime().optional(),
    publish: zod_1.z.boolean().optional(),
})
    .refine((data) => data.title !== undefined ||
    data.description !== undefined ||
    data.platform !== undefined ||
    data.platformLabel !== undefined ||
    data.registrationUrl !== undefined ||
    data.mode !== undefined ||
    data.venue !== undefined ||
    data.prizePool !== undefined ||
    data.teamSize !== undefined ||
    data.tags !== undefined ||
    data.startAt !== undefined ||
    data.endAt !== undefined ||
    data.registrationDeadline !== undefined ||
    data.publish !== undefined, { message: 'At least one field must be provided to update.' });
exports.cancelCompetitionInputSchema = zod_1.z.object({
    competitionId: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(3).max(500).optional(),
});
exports.userSessionSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    sessionId: zod_1.z.string().min(8),
    deviceLabel: zod_1.z.string().max(120).nullable().optional(),
    platform: zod_1.z.string().max(40).optional(),
    appVersion: zod_1.z.string().max(40).optional(),
    buildVersion: zod_1.z.string().max(40).optional(),
    osVersion: zod_1.z.string().max(40).optional(),
    currentRoute: zod_1.z.string().max(200).optional(),
    currentFeature: zod_1.z.string().max(80).optional(),
    lastSeenAt: zod_1.z.unknown(),
    createdAt: zod_1.z.unknown().optional(),
});
exports.claimUserSessionInputSchema = zod_1.z.object({
    sessionId: zod_1.z.string().min(8).max(128),
    deviceLabel: zod_1.z.string().max(120).optional(),
    platform: zod_1.z.string().max(40).optional(),
    appVersion: zod_1.z.string().max(40).optional(),
    buildVersion: zod_1.z.string().max(40).optional(),
    osVersion: zod_1.z.string().max(40).optional(),
});
exports.refreshUserSessionInputSchema = zod_1.z.object({
    sessionId: zod_1.z.string().min(8).max(128),
    currentRoute: zod_1.z.string().max(200).optional(),
    currentFeature: zod_1.z.string().max(80).optional(),
});
exports.codingQuestionDifficultySchema = zod_1.z.enum(['EASY', 'MEDIUM', 'HARD']);
exports.codingQuestionSchema = zod_1.z.object({
    authorId: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1).max(120),
    title: zod_1.z.string().min(3).max(140),
    problemStatement: zod_1.z.string().min(20).max(2500),
    solution: zod_1.z.string().min(20).max(8000),
    language: zod_1.z.string().min(1).max(40),
    difficulty: exports.codingQuestionDifficultySchema,
    tags: zod_1.z.array(zod_1.z.string().min(1).max(24)).max(5).default([]),
    likedByUserIds: zod_1.z.array(zod_1.z.string()).default([]),
    commentCount: zod_1.z.number().int().min(0).default(0),
    flagCount: zod_1.z.number().int().min(0).default(0),
    isActive: zod_1.z.boolean().default(true),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.createCodingQuestionInputSchema = exports.codingQuestionSchema.omit({
    likedByUserIds: true,
    commentCount: true,
    flagCount: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
});
exports.codingQuestionCommentSchema = zod_1.z.object({
    questionId: zod_1.z.string().min(1),
    authorId: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1).max(120),
    body: zod_1.z.string().min(2).max(1000),
    createdAt: zod_1.z.unknown().optional(),
});
exports.codingQuestionFlagSchema = zod_1.z.object({
    questionId: zod_1.z.string().min(1),
    reporterId: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(3).max(300),
    createdAt: zod_1.z.unknown().optional(),
});
exports.networkProfileSchema = zod_1.z.object({
    userId: zod_1.z.string().min(1),
    displayName: zod_1.z.string().min(1).max(120),
    username: zod_1.z.string().min(1).max(40),
    citianId: zod_1.z.string().optional(),
    departmentId: zod_1.z.string().min(1),
    departmentName: zod_1.z.string().min(1).max(120),
    year: zod_1.z.string().min(1).max(20),
    section: zod_1.z.string().min(1).max(20),
    bio: zod_1.z.string().max(240).default(''),
    skills: zod_1.z.array(zod_1.z.string().min(1).max(32)).max(10).default([]),
    interests: zod_1.z.array(zod_1.z.string().min(1).max(32)).max(10).default([]),
    githubUrl: zod_1.z.string().url().optional().or(zod_1.z.literal('')),
    linkedinUrl: zod_1.z.string().url().optional().or(zod_1.z.literal('')),
    visibility: zod_1.z.enum(['COLLEGE_ONLY', 'PRIVATE']).default('COLLEGE_ONLY'),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.connectionRequestSchema = zod_1.z.object({
    requesterId: zod_1.z.string().min(1),
    recipientId: zod_1.z.string().min(1),
    status: zod_1.z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED']),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.connectionSchema = zod_1.z.object({
    userIds: zod_1.z.array(zod_1.z.string().min(1)).length(2),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.blockedUserSchema = zod_1.z.object({
    blockerId: zod_1.z.string().min(1),
    blockedId: zod_1.z.string().min(1),
    createdAt: zod_1.z.unknown().optional(),
});
exports.profileReportSchema = zod_1.z.object({
    reporterId: zod_1.z.string().min(1),
    targetUserId: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(3).max(300),
    status: zod_1.z.enum(['OPEN', 'RESOLVED']).default('OPEN'),
    createdAt: zod_1.z.unknown().optional(),
});
exports.networkConversationSchema = zod_1.z.object({
    memberIds: zod_1.z.array(zod_1.z.string().min(1)).length(2),
    lastMessage: zod_1.z.string().max(1000).default(''),
    lastMessageAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.networkMessageSchema = zod_1.z.object({
    conversationId: zod_1.z.string().min(1),
    senderId: zod_1.z.string().min(1),
    body: zod_1.z.string().min(1).max(1000),
    createdAt: zod_1.z.unknown().optional(),
});
exports.networkPostSchema = zod_1.z.object({
    authorId: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1).max(120),
    type: zod_1.z.enum(['PROJECT', 'ACHIEVEMENT', 'INTERNSHIP', 'RESOURCE', 'UPDATE']),
    title: zod_1.z.string().min(3).max(120),
    body: zod_1.z.string().min(10).max(1500),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(32)).max(5).default([]),
    likedByUserIds: zod_1.z.array(zod_1.z.string()).default([]),
    commentCount: zod_1.z.number().int().min(0).default(0),
    flagCount: zod_1.z.number().int().min(0).default(0),
    isActive: zod_1.z.boolean().default(true),
    createdAt: zod_1.z.unknown().optional(),
    updatedAt: zod_1.z.unknown().optional(),
});
exports.releaseUserSessionInputSchema = zod_1.z.object({
    sessionId: zod_1.z.string().min(8).max(128),
});
exports.reportClientErrorInputSchema = zod_1.z.object({
    message: zod_1.z.string().min(1).max(1000),
    code: zod_1.z.string().max(120).optional(),
    feature: zod_1.z.enum(constants_1.CLIENT_ERROR_FEATURES),
    operation: zod_1.z.string().min(1).max(120),
    severity: zod_1.z.enum(constants_1.CLIENT_ERROR_SEVERITIES).default('ERROR'),
    platform: zod_1.z.string().min(1).max(30),
    appVersion: zod_1.z.string().max(40).optional(),
    buildVersion: zod_1.z.string().max(40).optional(),
    deviceModel: zod_1.z.string().max(100).optional(),
    osVersion: zod_1.z.string().max(80).optional(),
    route: zod_1.z.string().max(200).optional(),
    context: zod_1.z.record(zod_1.z.union([zod_1.z.string(), zod_1.z.number(), zod_1.z.boolean(), zod_1.z.null()])).optional(),
});
//# sourceMappingURL=index.js.map