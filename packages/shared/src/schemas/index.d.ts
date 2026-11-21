import { z } from 'zod';
export declare const usernameSchema: z.ZodString;
export declare const roleSchema: z.ZodEnum<["STUDENT", "HOD", "ADMIN", "COMPETITIONS_ADMIN", "SUPER_ADMIN"]>;
export declare const userSchema: z.ZodObject<{
    uid: z.ZodString;
    name: z.ZodString;
    username: z.ZodOptional<z.ZodString>;
    usernameLower: z.ZodOptional<z.ZodString>;
    citianId: z.ZodOptional<z.ZodString>;
    email: z.ZodString;
    phone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    role: z.ZodEnum<["STUDENT", "HOD", "ADMIN", "COMPETITIONS_ADMIN", "SUPER_ADMIN"]>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    uid: string;
    name: string;
    email: string;
    phone: string;
    role: "STUDENT" | "HOD" | "ADMIN" | "COMPETITIONS_ADMIN" | "SUPER_ADMIN";
    isActive: boolean;
    username?: string | undefined;
    usernameLower?: string | undefined;
    citianId?: string | undefined;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    uid: string;
    name: string;
    email: string;
    role: "STUDENT" | "HOD" | "ADMIN" | "COMPETITIONS_ADMIN" | "SUPER_ADMIN";
    username?: string | undefined;
    usernameLower?: string | undefined;
    citianId?: string | undefined;
    phone?: string | undefined;
    isActive?: boolean | undefined;
    createdAt?: unknown;
    updatedAt?: unknown;
}>;
export declare const studentSchema: z.ZodObject<{
    userId: z.ZodString;
    registerNumber: z.ZodString;
    departmentId: z.ZodString;
    year: z.ZodString;
    section: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    registerNumber: string;
    departmentId: string;
    year: string;
    section: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    userId: string;
    registerNumber: string;
    departmentId: string;
    year: string;
    section: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}>;
export declare const hodSchema: z.ZodObject<{
    userId: z.ZodString;
    departmentId: z.ZodString;
    designation: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    departmentId: string;
    designation: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    userId: string;
    departmentId: string;
    designation: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}>;
export declare const departmentSchema: z.ZodObject<{
    name: z.ZodString;
    code: z.ZodString;
    hodId: z.ZodOptional<z.ZodString>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    name: string;
    isActive: boolean;
    code: string;
    createdAt?: unknown;
    updatedAt?: unknown;
    hodId?: string | undefined;
}, {
    name: string;
    code: string;
    isActive?: boolean | undefined;
    createdAt?: unknown;
    updatedAt?: unknown;
    hodId?: string | undefined;
}>;
export declare const notificationSchema: z.ZodObject<{
    userId: z.ZodString;
    title: z.ZodString;
    body: z.ZodString;
    type: z.ZodEnum<["EVENT_REGISTRATION_CONFIRMED", "EVENT_REGISTRATION_CANCELLED", "EVENT_REGISTRATION_PENDING", "EVENT_REGISTRATION_WAITLISTED", "EVENT_WAITLIST_PROMOTED", "EVENT_REGISTRATION_APPROVED", "EVENT_REGISTRATION_REJECTED", "EVENT_ATTENDANCE_CONFIRMED", "EVENT_CANCELLED", "EVENT_ANNOUNCEMENT"]>;
    entityType: z.ZodString;
    entityId: z.ZodString;
    isRead: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    type: "EVENT_REGISTRATION_CONFIRMED" | "EVENT_REGISTRATION_CANCELLED" | "EVENT_REGISTRATION_PENDING" | "EVENT_REGISTRATION_WAITLISTED" | "EVENT_WAITLIST_PROMOTED" | "EVENT_REGISTRATION_APPROVED" | "EVENT_REGISTRATION_REJECTED" | "EVENT_ATTENDANCE_CONFIRMED" | "EVENT_CANCELLED" | "EVENT_ANNOUNCEMENT";
    userId: string;
    title: string;
    body: string;
    entityType: string;
    entityId: string;
    isRead: boolean;
    createdAt?: unknown;
}, {
    type: "EVENT_REGISTRATION_CONFIRMED" | "EVENT_REGISTRATION_CANCELLED" | "EVENT_REGISTRATION_PENDING" | "EVENT_REGISTRATION_WAITLISTED" | "EVENT_WAITLIST_PROMOTED" | "EVENT_REGISTRATION_APPROVED" | "EVENT_REGISTRATION_REJECTED" | "EVENT_ATTENDANCE_CONFIRMED" | "EVENT_CANCELLED" | "EVENT_ANNOUNCEMENT";
    userId: string;
    title: string;
    body: string;
    entityType: string;
    entityId: string;
    createdAt?: unknown;
    isRead?: boolean | undefined;
}>;
export declare const provisionUserInputSchema: z.ZodEffects<z.ZodObject<{
    email: z.ZodString;
    name: z.ZodString;
    password: z.ZodOptional<z.ZodString>;
    phone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    role: z.ZodEnum<["STUDENT", "HOD", "ADMIN", "COMPETITIONS_ADMIN", "SUPER_ADMIN"]>;
    departmentId: z.ZodOptional<z.ZodString>;
    registerNumber: z.ZodOptional<z.ZodString>;
    year: z.ZodOptional<z.ZodString>;
    section: z.ZodOptional<z.ZodString>;
    designation: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    phone: string;
    role: "STUDENT" | "HOD" | "ADMIN" | "COMPETITIONS_ADMIN" | "SUPER_ADMIN";
    registerNumber?: string | undefined;
    departmentId?: string | undefined;
    year?: string | undefined;
    section?: string | undefined;
    designation?: string | undefined;
    password?: string | undefined;
}, {
    name: string;
    email: string;
    role: "STUDENT" | "HOD" | "ADMIN" | "COMPETITIONS_ADMIN" | "SUPER_ADMIN";
    phone?: string | undefined;
    registerNumber?: string | undefined;
    departmentId?: string | undefined;
    year?: string | undefined;
    section?: string | undefined;
    designation?: string | undefined;
    password?: string | undefined;
}>, {
    name: string;
    email: string;
    phone: string;
    role: "STUDENT" | "HOD" | "ADMIN" | "COMPETITIONS_ADMIN" | "SUPER_ADMIN";
    registerNumber?: string | undefined;
    departmentId?: string | undefined;
    year?: string | undefined;
    section?: string | undefined;
    designation?: string | undefined;
    password?: string | undefined;
}, {
    name: string;
    email: string;
    role: "STUDENT" | "HOD" | "ADMIN" | "COMPETITIONS_ADMIN" | "SUPER_ADMIN";
    phone?: string | undefined;
    registerNumber?: string | undefined;
    departmentId?: string | undefined;
    year?: string | undefined;
    section?: string | undefined;
    designation?: string | undefined;
    password?: string | undefined;
}>;
export declare const registerStudentInputSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    username: z.ZodString;
    phone: z.ZodString;
    registerNumber: z.ZodString;
    departmentId: z.ZodString;
    year: z.ZodString;
    section: z.ZodString;
}, "strip", z.ZodTypeAny, {
    username: string;
    email: string;
    phone: string;
    registerNumber: string;
    departmentId: string;
    year: string;
    section: string;
    password: string;
}, {
    username: string;
    email: string;
    phone: string;
    registerNumber: string;
    departmentId: string;
    year: string;
    section: string;
    password: string;
}>;
export declare const setupUsernameInputSchema: z.ZodObject<{
    username: z.ZodString;
}, "strip", z.ZodTypeAny, {
    username: string;
}, {
    username: string;
}>;
export declare const registerDeviceTokenInputSchema: z.ZodObject<{
    fcmToken: z.ZodString;
    platform: z.ZodEnum<["android", "ios", "web"]>;
    deviceId: z.ZodString;
    appVersion: z.ZodString;
}, "strip", z.ZodTypeAny, {
    fcmToken: string;
    platform: "android" | "ios" | "web";
    deviceId: string;
    appVersion: string;
}, {
    fcmToken: string;
    platform: "android" | "ios" | "web";
    deviceId: string;
    appVersion: string;
}>;
export declare const markNotificationReadInputSchema: z.ZodObject<{
    notificationId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    notificationId: string;
}, {
    notificationId: string;
}>;
export declare const eventTypeSchema: z.ZodEnum<["EVENT", "HACKATHON", "WORKSHOP", "MEETUP"]>;
export declare const eventStatusSchema: z.ZodEnum<["DRAFT", "PENDING_ADMIN_REVIEW", "PUBLISHED", "REJECTED", "CANCELLED", "COMPLETED"]>;
export declare const eventApprovalModeSchema: z.ZodEnum<["AUTO", "MANUAL"]>;
export declare const eventRegistrationStatusSchema: z.ZodEnum<["REGISTERED", "PENDING", "WAITLISTED", "APPROVED", "REJECTED", "CANCELLED", "ATTENDED"]>;
export declare const eventAnnouncementPrioritySchema: z.ZodEnum<["NORMAL", "IMPORTANT", "URGENT"]>;
export declare const eventAnnouncementAudienceSchema: z.ZodEnum<["APPROVED", "WAITLISTED", "ALL_REGISTERED", "CHECKED_IN"]>;
export declare const eventSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    posterUrl: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<["EVENT", "HACKATHON", "WORKSHOP", "MEETUP"]>;
    organizerUserId: z.ZodString;
    organizerName: z.ZodString;
    departmentId: z.ZodNullable<z.ZodString>;
    venue: z.ZodString;
    startAt: z.ZodUnknown;
    endAt: z.ZodUnknown;
    registrationDeadline: z.ZodUnknown;
    maxParticipants: z.ZodNullable<z.ZodNumber>;
    registrationCount: z.ZodDefault<z.ZodNumber>;
    waitlistCount: z.ZodDefault<z.ZodNumber>;
    approvedCount: z.ZodDefault<z.ZodNumber>;
    approvalMode: z.ZodDefault<z.ZodEnum<["AUTO", "MANUAL"]>>;
    status: z.ZodEnum<["DRAFT", "PENDING_ADMIN_REVIEW", "PUBLISHED", "REJECTED", "CANCELLED", "COMPLETED"]>;
    approvalReason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    approvedBy: z.ZodOptional<z.ZodString>;
    approvedAt: z.ZodOptional<z.ZodUnknown>;
    rejectedBy: z.ZodOptional<z.ZodString>;
    rejectedAt: z.ZodOptional<z.ZodUnknown>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    type: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP";
    status: "DRAFT" | "PENDING_ADMIN_REVIEW" | "PUBLISHED" | "REJECTED" | "CANCELLED" | "COMPLETED";
    departmentId: string | null;
    title: string;
    description: string;
    organizerUserId: string;
    organizerName: string;
    venue: string;
    maxParticipants: number | null;
    registrationCount: number;
    waitlistCount: number;
    approvedCount: number;
    approvalMode: "AUTO" | "MANUAL";
    tags: string[];
    createdAt?: unknown;
    updatedAt?: unknown;
    posterUrl?: string | undefined;
    startAt?: unknown;
    endAt?: unknown;
    registrationDeadline?: unknown;
    approvalReason?: string | null | undefined;
    approvedBy?: string | undefined;
    approvedAt?: unknown;
    rejectedBy?: string | undefined;
    rejectedAt?: unknown;
}, {
    type: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP";
    status: "DRAFT" | "PENDING_ADMIN_REVIEW" | "PUBLISHED" | "REJECTED" | "CANCELLED" | "COMPLETED";
    departmentId: string | null;
    title: string;
    description: string;
    organizerUserId: string;
    organizerName: string;
    venue: string;
    maxParticipants: number | null;
    createdAt?: unknown;
    updatedAt?: unknown;
    posterUrl?: string | undefined;
    startAt?: unknown;
    endAt?: unknown;
    registrationDeadline?: unknown;
    registrationCount?: number | undefined;
    waitlistCount?: number | undefined;
    approvedCount?: number | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    approvalReason?: string | null | undefined;
    approvedBy?: string | undefined;
    approvedAt?: unknown;
    rejectedBy?: string | undefined;
    rejectedAt?: unknown;
    tags?: string[] | undefined;
}>;
export declare const eventRegistrationSchema: z.ZodObject<{
    eventId: z.ZodString;
    userId: z.ZodString;
    studentName: z.ZodString;
    registerNumber: z.ZodString;
    phoneNumber: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    departmentId: z.ZodString;
    eventTitle: z.ZodOptional<z.ZodString>;
    eventType: z.ZodOptional<z.ZodEnum<["EVENT", "HACKATHON", "WORKSHOP", "MEETUP"]>>;
    eventVenue: z.ZodOptional<z.ZodString>;
    eventStartAt: z.ZodOptional<z.ZodUnknown>;
    status: z.ZodEnum<["REGISTERED", "PENDING", "WAITLISTED", "APPROVED", "REJECTED", "CANCELLED", "ATTENDED"]>;
    approvalReason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    approvedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    rejectedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    ticketToken: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    ticketIssuedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    attendedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    checkedInByUserId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    registeredAt: z.ZodOptional<z.ZodUnknown>;
    waitlistedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    promotedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    cancelledAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    status: "REJECTED" | "CANCELLED" | "REGISTERED" | "PENDING" | "WAITLISTED" | "APPROVED" | "ATTENDED";
    userId: string;
    registerNumber: string;
    departmentId: string;
    eventId: string;
    studentName: string;
    phoneNumber: string;
    approvalReason?: string | null | undefined;
    approvedAt?: unknown;
    rejectedAt?: unknown;
    eventTitle?: string | undefined;
    eventType?: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP" | undefined;
    eventVenue?: string | undefined;
    eventStartAt?: unknown;
    ticketToken?: string | null | undefined;
    ticketIssuedAt?: unknown;
    attendedAt?: unknown;
    checkedInByUserId?: string | null | undefined;
    registeredAt?: unknown;
    waitlistedAt?: unknown;
    promotedAt?: unknown;
    cancelledAt?: unknown;
}, {
    status: "REJECTED" | "CANCELLED" | "REGISTERED" | "PENDING" | "WAITLISTED" | "APPROVED" | "ATTENDED";
    userId: string;
    registerNumber: string;
    departmentId: string;
    eventId: string;
    studentName: string;
    approvalReason?: string | null | undefined;
    approvedAt?: unknown;
    rejectedAt?: unknown;
    phoneNumber?: string | undefined;
    eventTitle?: string | undefined;
    eventType?: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP" | undefined;
    eventVenue?: string | undefined;
    eventStartAt?: unknown;
    ticketToken?: string | null | undefined;
    ticketIssuedAt?: unknown;
    attendedAt?: unknown;
    checkedInByUserId?: string | null | undefined;
    registeredAt?: unknown;
    waitlistedAt?: unknown;
    promotedAt?: unknown;
    cancelledAt?: unknown;
}>;
export declare const createEventInputSchema: z.ZodEffects<z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    posterUrl: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<["EVENT", "HACKATHON", "WORKSHOP", "MEETUP"]>;
    departmentId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    venue: z.ZodString;
    startAt: z.ZodString;
    endAt: z.ZodString;
    registrationDeadline: z.ZodString;
    maxParticipants: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    approvalMode: z.ZodDefault<z.ZodEnum<["AUTO", "MANUAL"]>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    type: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP";
    title: string;
    description: string;
    venue: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    approvalMode: "AUTO" | "MANUAL";
    departmentId?: string | null | undefined;
    posterUrl?: string | undefined;
    maxParticipants?: number | null | undefined;
    tags?: string[] | undefined;
}, {
    type: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP";
    title: string;
    description: string;
    venue: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    departmentId?: string | null | undefined;
    posterUrl?: string | undefined;
    maxParticipants?: number | null | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    tags?: string[] | undefined;
}>, {
    type: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP";
    title: string;
    description: string;
    venue: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    approvalMode: "AUTO" | "MANUAL";
    departmentId?: string | null | undefined;
    posterUrl?: string | undefined;
    maxParticipants?: number | null | undefined;
    tags?: string[] | undefined;
}, {
    type: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP";
    title: string;
    description: string;
    venue: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    departmentId?: string | null | undefined;
    posterUrl?: string | undefined;
    maxParticipants?: number | null | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    tags?: string[] | undefined;
}>;
export declare const updateEventInputSchema: z.ZodEffects<z.ZodObject<{
    eventId: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    posterUrl: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodEnum<["EVENT", "HACKATHON", "WORKSHOP", "MEETUP"]>>;
    venue: z.ZodOptional<z.ZodString>;
    startAt: z.ZodOptional<z.ZodString>;
    endAt: z.ZodOptional<z.ZodString>;
    registrationDeadline: z.ZodOptional<z.ZodString>;
    maxParticipants: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    approvalMode: z.ZodOptional<z.ZodEnum<["AUTO", "MANUAL"]>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    eventId: string;
    type?: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    posterUrl?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    maxParticipants?: number | null | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    tags?: string[] | undefined;
}, {
    eventId: string;
    type?: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    posterUrl?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    maxParticipants?: number | null | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    tags?: string[] | undefined;
}>, {
    eventId: string;
    type?: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    posterUrl?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    maxParticipants?: number | null | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    tags?: string[] | undefined;
}, {
    eventId: string;
    type?: "EVENT" | "HACKATHON" | "WORKSHOP" | "MEETUP" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    posterUrl?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    maxParticipants?: number | null | undefined;
    approvalMode?: "AUTO" | "MANUAL" | undefined;
    tags?: string[] | undefined;
}>;
export declare const cancelEventInputSchema: z.ZodObject<{
    eventId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    eventId: string;
    reason?: string | undefined;
}, {
    eventId: string;
    reason?: string | undefined;
}>;
export declare const registerForEventInputSchema: z.ZodObject<{
    eventId: z.ZodString;
    attendeeName: z.ZodString;
    registerNumber: z.ZodString;
    phoneNumber: z.ZodString;
}, "strip", z.ZodTypeAny, {
    registerNumber: string;
    eventId: string;
    phoneNumber: string;
    attendeeName: string;
}, {
    registerNumber: string;
    eventId: string;
    phoneNumber: string;
    attendeeName: string;
}>;
export declare const eventAnnouncementSchema: z.ZodObject<{
    eventId: z.ZodString;
    eventTitle: z.ZodString;
    organizerUserId: z.ZodString;
    organizerName: z.ZodString;
    message: z.ZodString;
    priority: z.ZodEnum<["NORMAL", "IMPORTANT", "URGENT"]>;
    audience: z.ZodEnum<["APPROVED", "WAITLISTED", "ALL_REGISTERED", "CHECKED_IN"]>;
    isPinned: z.ZodDefault<z.ZodBoolean>;
    recipientCount: z.ZodDefault<z.ZodNumber>;
    acknowledgedCount: z.ZodDefault<z.ZodNumber>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    message: string;
    organizerUserId: string;
    organizerName: string;
    eventId: string;
    eventTitle: string;
    priority: "NORMAL" | "IMPORTANT" | "URGENT";
    audience: "WAITLISTED" | "APPROVED" | "ALL_REGISTERED" | "CHECKED_IN";
    isPinned: boolean;
    recipientCount: number;
    acknowledgedCount: number;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    message: string;
    organizerUserId: string;
    organizerName: string;
    eventId: string;
    eventTitle: string;
    priority: "NORMAL" | "IMPORTANT" | "URGENT";
    audience: "WAITLISTED" | "APPROVED" | "ALL_REGISTERED" | "CHECKED_IN";
    createdAt?: unknown;
    updatedAt?: unknown;
    isPinned?: boolean | undefined;
    recipientCount?: number | undefined;
    acknowledgedCount?: number | undefined;
}>;
export declare const eventAnnouncementReceiptSchema: z.ZodObject<{
    announcementId: z.ZodString;
    eventId: z.ZodString;
    userId: z.ZodString;
    isActive: z.ZodDefault<z.ZodBoolean>;
    readAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    acknowledgedAt: z.ZodOptional<z.ZodNullable<z.ZodUnknown>>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    isActive: boolean;
    userId: string;
    eventId: string;
    announcementId: string;
    createdAt?: unknown;
    readAt?: unknown;
    acknowledgedAt?: unknown;
}, {
    userId: string;
    eventId: string;
    announcementId: string;
    isActive?: boolean | undefined;
    createdAt?: unknown;
    readAt?: unknown;
    acknowledgedAt?: unknown;
}>;
export declare const unregisterFromEventInputSchema: z.ZodObject<{
    eventId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    eventId: string;
}, {
    eventId: string;
}>;
export declare const approveEventRegistrationInputSchema: z.ZodObject<{
    registrationId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    registrationId: string;
}, {
    registrationId: string;
}>;
export declare const rejectEventRegistrationInputSchema: z.ZodObject<{
    registrationId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    registrationId: string;
    reason?: string | undefined;
}, {
    registrationId: string;
    reason?: string | undefined;
}>;
export declare const removeEventAttendeeInputSchema: z.ZodObject<{
    registrationId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    registrationId: string;
    reason?: string | undefined;
}, {
    registrationId: string;
    reason?: string | undefined;
}>;
export declare const approveAllEventRegistrationsInputSchema: z.ZodObject<{
    eventId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    eventId: string;
}, {
    eventId: string;
}>;
export declare const getEventTicketInputSchema: z.ZodObject<{
    eventId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    eventId: string;
}, {
    eventId: string;
}>;
export declare const checkInEventAttendeeInputSchema: z.ZodObject<{
    registrationId: z.ZodString;
    ticketToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    ticketToken: string;
    registrationId: string;
}, {
    ticketToken: string;
    registrationId: string;
}>;
export declare const publishEventAnnouncementInputSchema: z.ZodObject<{
    requestId: z.ZodOptional<z.ZodString>;
    eventId: z.ZodString;
    message: z.ZodString;
    priority: z.ZodDefault<z.ZodEnum<["NORMAL", "IMPORTANT", "URGENT"]>>;
    audience: z.ZodDefault<z.ZodEnum<["APPROVED", "WAITLISTED", "ALL_REGISTERED", "CHECKED_IN"]>>;
    isPinned: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    message: string;
    eventId: string;
    priority: "NORMAL" | "IMPORTANT" | "URGENT";
    audience: "WAITLISTED" | "APPROVED" | "ALL_REGISTERED" | "CHECKED_IN";
    isPinned: boolean;
    requestId?: string | undefined;
}, {
    message: string;
    eventId: string;
    priority?: "NORMAL" | "IMPORTANT" | "URGENT" | undefined;
    audience?: "WAITLISTED" | "APPROVED" | "ALL_REGISTERED" | "CHECKED_IN" | undefined;
    isPinned?: boolean | undefined;
    requestId?: string | undefined;
}>;
export declare const acknowledgeEventAnnouncementInputSchema: z.ZodObject<{
    announcementId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    announcementId: string;
}, {
    announcementId: string;
}>;
export declare const competitionPlatformSchema: z.ZodEnum<["DEVPOST", "HACKEREARTH", "UNSTOP", "HACKATHON_COM", "CODECHEF", "CODEFORCES", "OTHER"]>;
export declare const competitionModeSchema: z.ZodEnum<["ONLINE", "OFFLINE", "HYBRID"]>;
export declare const competitionStatusSchema: z.ZodEnum<["DRAFT", "PUBLISHED", "CANCELLED"]>;
export declare const competitionSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    platform: z.ZodEnum<["DEVPOST", "HACKEREARTH", "UNSTOP", "HACKATHON_COM", "CODECHEF", "CODEFORCES", "OTHER"]>;
    platformLabel: z.ZodOptional<z.ZodString>;
    registrationUrl: z.ZodString;
    mode: z.ZodEnum<["ONLINE", "OFFLINE", "HYBRID"]>;
    venue: z.ZodOptional<z.ZodString>;
    startAt: z.ZodUnknown;
    endAt: z.ZodUnknown;
    registrationDeadline: z.ZodUnknown;
    prizePool: z.ZodOptional<z.ZodString>;
    teamSize: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    status: z.ZodEnum<["DRAFT", "PUBLISHED", "CANCELLED"]>;
    createdByUserId: z.ZodString;
    createdByName: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    status: "DRAFT" | "PUBLISHED" | "CANCELLED";
    title: string;
    platform: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER";
    description: string;
    tags: string[];
    registrationUrl: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    createdByUserId: string;
    createdByName: string;
    createdAt?: unknown;
    updatedAt?: unknown;
    venue?: string | undefined;
    startAt?: unknown;
    endAt?: unknown;
    registrationDeadline?: unknown;
    platformLabel?: string | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
}, {
    status: "DRAFT" | "PUBLISHED" | "CANCELLED";
    title: string;
    platform: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER";
    description: string;
    registrationUrl: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    createdByUserId: string;
    createdByName: string;
    createdAt?: unknown;
    updatedAt?: unknown;
    venue?: string | undefined;
    startAt?: unknown;
    endAt?: unknown;
    registrationDeadline?: unknown;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
}>;
export declare const createCompetitionInputSchema: z.ZodEffects<z.ZodObject<{
    startAt: z.ZodString;
    endAt: z.ZodString;
    registrationDeadline: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    platform: z.ZodEnum<["DEVPOST", "HACKEREARTH", "UNSTOP", "HACKATHON_COM", "CODECHEF", "CODEFORCES", "OTHER"]>;
    platformLabel: z.ZodOptional<z.ZodString>;
    registrationUrl: z.ZodString;
    mode: z.ZodEnum<["ONLINE", "OFFLINE", "HYBRID"]>;
    venue: z.ZodOptional<z.ZodString>;
    prizePool: z.ZodOptional<z.ZodString>;
    teamSize: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    publish: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    title: string;
    platform: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER";
    description: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    registrationUrl: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    venue?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}, {
    title: string;
    platform: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER";
    description: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    registrationUrl: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    venue?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}>, {
    title: string;
    platform: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER";
    description: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    registrationUrl: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    venue?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}, {
    title: string;
    platform: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER";
    description: string;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    registrationUrl: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    venue?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}>;
export declare const updateCompetitionInputSchema: z.ZodEffects<z.ZodObject<{
    competitionId: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    platform: z.ZodOptional<z.ZodEnum<["DEVPOST", "HACKEREARTH", "UNSTOP", "HACKATHON_COM", "CODECHEF", "CODEFORCES", "OTHER"]>>;
    platformLabel: z.ZodOptional<z.ZodString>;
    registrationUrl: z.ZodOptional<z.ZodString>;
    mode: z.ZodOptional<z.ZodEnum<["ONLINE", "OFFLINE", "HYBRID"]>>;
    venue: z.ZodOptional<z.ZodString>;
    prizePool: z.ZodOptional<z.ZodString>;
    teamSize: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    startAt: z.ZodOptional<z.ZodString>;
    endAt: z.ZodOptional<z.ZodString>;
    registrationDeadline: z.ZodOptional<z.ZodString>;
    publish: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    competitionId: string;
    title?: string | undefined;
    platform?: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER" | undefined;
    description?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    registrationUrl?: string | undefined;
    mode?: "ONLINE" | "OFFLINE" | "HYBRID" | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}, {
    competitionId: string;
    title?: string | undefined;
    platform?: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER" | undefined;
    description?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    registrationUrl?: string | undefined;
    mode?: "ONLINE" | "OFFLINE" | "HYBRID" | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}>, {
    competitionId: string;
    title?: string | undefined;
    platform?: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER" | undefined;
    description?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    registrationUrl?: string | undefined;
    mode?: "ONLINE" | "OFFLINE" | "HYBRID" | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}, {
    competitionId: string;
    title?: string | undefined;
    platform?: "DEVPOST" | "HACKEREARTH" | "UNSTOP" | "HACKATHON_COM" | "CODECHEF" | "CODEFORCES" | "OTHER" | undefined;
    description?: string | undefined;
    venue?: string | undefined;
    startAt?: string | undefined;
    endAt?: string | undefined;
    registrationDeadline?: string | undefined;
    tags?: string[] | undefined;
    platformLabel?: string | undefined;
    registrationUrl?: string | undefined;
    mode?: "ONLINE" | "OFFLINE" | "HYBRID" | undefined;
    prizePool?: string | undefined;
    teamSize?: string | undefined;
    publish?: boolean | undefined;
}>;
export declare const cancelCompetitionInputSchema: z.ZodObject<{
    competitionId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    competitionId: string;
    reason?: string | undefined;
}, {
    competitionId: string;
    reason?: string | undefined;
}>;
export declare const userSessionSchema: z.ZodObject<{
    userId: z.ZodString;
    sessionId: z.ZodString;
    deviceLabel: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    platform: z.ZodOptional<z.ZodString>;
    appVersion: z.ZodOptional<z.ZodString>;
    buildVersion: z.ZodOptional<z.ZodString>;
    osVersion: z.ZodOptional<z.ZodString>;
    currentRoute: z.ZodOptional<z.ZodString>;
    currentFeature: z.ZodOptional<z.ZodString>;
    lastSeenAt: z.ZodUnknown;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    sessionId: string;
    createdAt?: unknown;
    platform?: string | undefined;
    appVersion?: string | undefined;
    deviceLabel?: string | null | undefined;
    buildVersion?: string | undefined;
    osVersion?: string | undefined;
    currentRoute?: string | undefined;
    currentFeature?: string | undefined;
    lastSeenAt?: unknown;
}, {
    userId: string;
    sessionId: string;
    createdAt?: unknown;
    platform?: string | undefined;
    appVersion?: string | undefined;
    deviceLabel?: string | null | undefined;
    buildVersion?: string | undefined;
    osVersion?: string | undefined;
    currentRoute?: string | undefined;
    currentFeature?: string | undefined;
    lastSeenAt?: unknown;
}>;
export declare const claimUserSessionInputSchema: z.ZodObject<{
    sessionId: z.ZodString;
    deviceLabel: z.ZodOptional<z.ZodString>;
    platform: z.ZodOptional<z.ZodString>;
    appVersion: z.ZodOptional<z.ZodString>;
    buildVersion: z.ZodOptional<z.ZodString>;
    osVersion: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    sessionId: string;
    platform?: string | undefined;
    appVersion?: string | undefined;
    deviceLabel?: string | undefined;
    buildVersion?: string | undefined;
    osVersion?: string | undefined;
}, {
    sessionId: string;
    platform?: string | undefined;
    appVersion?: string | undefined;
    deviceLabel?: string | undefined;
    buildVersion?: string | undefined;
    osVersion?: string | undefined;
}>;
export declare const refreshUserSessionInputSchema: z.ZodObject<{
    sessionId: z.ZodString;
    currentRoute: z.ZodOptional<z.ZodString>;
    currentFeature: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    sessionId: string;
    currentRoute?: string | undefined;
    currentFeature?: string | undefined;
}, {
    sessionId: string;
    currentRoute?: string | undefined;
    currentFeature?: string | undefined;
}>;
export declare const codingQuestionDifficultySchema: z.ZodEnum<["EASY", "MEDIUM", "HARD"]>;
export declare const codingQuestionSchema: z.ZodObject<{
    authorId: z.ZodString;
    authorName: z.ZodString;
    title: z.ZodString;
    problemStatement: z.ZodString;
    solution: z.ZodString;
    language: z.ZodString;
    difficulty: z.ZodEnum<["EASY", "MEDIUM", "HARD"]>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    likedByUserIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    commentCount: z.ZodDefault<z.ZodNumber>;
    flagCount: z.ZodDefault<z.ZodNumber>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    isActive: boolean;
    title: string;
    tags: string[];
    authorId: string;
    authorName: string;
    problemStatement: string;
    solution: string;
    language: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    likedByUserIds: string[];
    commentCount: number;
    flagCount: number;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    title: string;
    authorId: string;
    authorName: string;
    problemStatement: string;
    solution: string;
    language: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    isActive?: boolean | undefined;
    createdAt?: unknown;
    updatedAt?: unknown;
    tags?: string[] | undefined;
    likedByUserIds?: string[] | undefined;
    commentCount?: number | undefined;
    flagCount?: number | undefined;
}>;
export declare const createCodingQuestionInputSchema: z.ZodObject<Omit<{
    authorId: z.ZodString;
    authorName: z.ZodString;
    title: z.ZodString;
    problemStatement: z.ZodString;
    solution: z.ZodString;
    language: z.ZodString;
    difficulty: z.ZodEnum<["EASY", "MEDIUM", "HARD"]>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    likedByUserIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    commentCount: z.ZodDefault<z.ZodNumber>;
    flagCount: z.ZodDefault<z.ZodNumber>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "isActive" | "createdAt" | "updatedAt" | "likedByUserIds" | "commentCount" | "flagCount">, "strip", z.ZodTypeAny, {
    title: string;
    tags: string[];
    authorId: string;
    authorName: string;
    problemStatement: string;
    solution: string;
    language: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
}, {
    title: string;
    authorId: string;
    authorName: string;
    problemStatement: string;
    solution: string;
    language: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    tags?: string[] | undefined;
}>;
export declare const codingQuestionCommentSchema: z.ZodObject<{
    questionId: z.ZodString;
    authorId: z.ZodString;
    authorName: z.ZodString;
    body: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    body: string;
    authorId: string;
    authorName: string;
    questionId: string;
    createdAt?: unknown;
}, {
    body: string;
    authorId: string;
    authorName: string;
    questionId: string;
    createdAt?: unknown;
}>;
export declare const codingQuestionFlagSchema: z.ZodObject<{
    questionId: z.ZodString;
    reporterId: z.ZodString;
    reason: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    reason: string;
    questionId: string;
    reporterId: string;
    createdAt?: unknown;
}, {
    reason: string;
    questionId: string;
    reporterId: string;
    createdAt?: unknown;
}>;
export declare const networkProfileSchema: z.ZodObject<{
    userId: z.ZodString;
    displayName: z.ZodString;
    username: z.ZodString;
    citianId: z.ZodOptional<z.ZodString>;
    departmentId: z.ZodString;
    departmentName: z.ZodString;
    year: z.ZodString;
    section: z.ZodString;
    bio: z.ZodDefault<z.ZodString>;
    skills: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    interests: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    githubUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    linkedinUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    visibility: z.ZodDefault<z.ZodEnum<["COLLEGE_ONLY", "PRIVATE"]>>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    username: string;
    userId: string;
    departmentId: string;
    year: string;
    section: string;
    displayName: string;
    departmentName: string;
    bio: string;
    skills: string[];
    interests: string[];
    visibility: "COLLEGE_ONLY" | "PRIVATE";
    citianId?: string | undefined;
    updatedAt?: unknown;
    githubUrl?: string | undefined;
    linkedinUrl?: string | undefined;
}, {
    username: string;
    userId: string;
    departmentId: string;
    year: string;
    section: string;
    displayName: string;
    departmentName: string;
    citianId?: string | undefined;
    updatedAt?: unknown;
    bio?: string | undefined;
    skills?: string[] | undefined;
    interests?: string[] | undefined;
    githubUrl?: string | undefined;
    linkedinUrl?: string | undefined;
    visibility?: "COLLEGE_ONLY" | "PRIVATE" | undefined;
}>;
export declare const connectionRequestSchema: z.ZodObject<{
    requesterId: z.ZodString;
    recipientId: z.ZodString;
    status: z.ZodEnum<["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"]>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    status: "REJECTED" | "CANCELLED" | "PENDING" | "ACCEPTED";
    requesterId: string;
    recipientId: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    status: "REJECTED" | "CANCELLED" | "PENDING" | "ACCEPTED";
    requesterId: string;
    recipientId: string;
    createdAt?: unknown;
    updatedAt?: unknown;
}>;
export declare const connectionSchema: z.ZodObject<{
    userIds: z.ZodArray<z.ZodString, "many">;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    userIds: string[];
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    userIds: string[];
    createdAt?: unknown;
    updatedAt?: unknown;
}>;
export declare const blockedUserSchema: z.ZodObject<{
    blockerId: z.ZodString;
    blockedId: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    blockerId: string;
    blockedId: string;
    createdAt?: unknown;
}, {
    blockerId: string;
    blockedId: string;
    createdAt?: unknown;
}>;
export declare const profileReportSchema: z.ZodObject<{
    reporterId: z.ZodString;
    targetUserId: z.ZodString;
    reason: z.ZodString;
    status: z.ZodDefault<z.ZodEnum<["OPEN", "RESOLVED"]>>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    status: "OPEN" | "RESOLVED";
    reason: string;
    reporterId: string;
    targetUserId: string;
    createdAt?: unknown;
}, {
    reason: string;
    reporterId: string;
    targetUserId: string;
    createdAt?: unknown;
    status?: "OPEN" | "RESOLVED" | undefined;
}>;
export declare const networkConversationSchema: z.ZodObject<{
    memberIds: z.ZodArray<z.ZodString, "many">;
    lastMessage: z.ZodDefault<z.ZodString>;
    lastMessageAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    memberIds: string[];
    lastMessage: string;
    updatedAt?: unknown;
    lastMessageAt?: unknown;
}, {
    memberIds: string[];
    updatedAt?: unknown;
    lastMessage?: string | undefined;
    lastMessageAt?: unknown;
}>;
export declare const networkMessageSchema: z.ZodObject<{
    conversationId: z.ZodString;
    senderId: z.ZodString;
    body: z.ZodString;
    createdAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    body: string;
    conversationId: string;
    senderId: string;
    createdAt?: unknown;
}, {
    body: string;
    conversationId: string;
    senderId: string;
    createdAt?: unknown;
}>;
export declare const networkPostSchema: z.ZodObject<{
    authorId: z.ZodString;
    authorName: z.ZodString;
    type: z.ZodEnum<["PROJECT", "ACHIEVEMENT", "INTERNSHIP", "RESOURCE", "UPDATE"]>;
    title: z.ZodString;
    body: z.ZodString;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    likedByUserIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    commentCount: z.ZodDefault<z.ZodNumber>;
    flagCount: z.ZodDefault<z.ZodNumber>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodOptional<z.ZodUnknown>;
    updatedAt: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    isActive: boolean;
    type: "PROJECT" | "ACHIEVEMENT" | "INTERNSHIP" | "RESOURCE" | "UPDATE";
    title: string;
    body: string;
    tags: string[];
    authorId: string;
    authorName: string;
    likedByUserIds: string[];
    commentCount: number;
    flagCount: number;
    createdAt?: unknown;
    updatedAt?: unknown;
}, {
    type: "PROJECT" | "ACHIEVEMENT" | "INTERNSHIP" | "RESOURCE" | "UPDATE";
    title: string;
    body: string;
    authorId: string;
    authorName: string;
    isActive?: boolean | undefined;
    createdAt?: unknown;
    updatedAt?: unknown;
    tags?: string[] | undefined;
    likedByUserIds?: string[] | undefined;
    commentCount?: number | undefined;
    flagCount?: number | undefined;
}>;
export declare const releaseUserSessionInputSchema: z.ZodObject<{
    sessionId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    sessionId: string;
}, {
    sessionId: string;
}>;
export declare const reportClientErrorInputSchema: z.ZodObject<{
    message: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    feature: z.ZodEnum<["APP_STARTUP", "AUTH", "EVENTS", "EVENT_REGISTRATION", "EVENT_TICKET", "EVENT_BROADCAST", "DOUBTS", "COMPETITIONS", "NOTIFICATIONS", "UNKNOWN"]>;
    operation: z.ZodString;
    severity: z.ZodDefault<z.ZodEnum<["WARNING", "ERROR", "FATAL"]>>;
    platform: z.ZodString;
    appVersion: z.ZodOptional<z.ZodString>;
    buildVersion: z.ZodOptional<z.ZodString>;
    deviceModel: z.ZodOptional<z.ZodString>;
    osVersion: z.ZodOptional<z.ZodString>;
    route: z.ZodOptional<z.ZodString>;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
}, "strip", z.ZodTypeAny, {
    message: string;
    platform: string;
    feature: "APP_STARTUP" | "AUTH" | "EVENTS" | "EVENT_REGISTRATION" | "EVENT_TICKET" | "EVENT_BROADCAST" | "DOUBTS" | "COMPETITIONS" | "NOTIFICATIONS" | "UNKNOWN";
    operation: string;
    severity: "WARNING" | "ERROR" | "FATAL";
    code?: string | undefined;
    appVersion?: string | undefined;
    buildVersion?: string | undefined;
    osVersion?: string | undefined;
    deviceModel?: string | undefined;
    route?: string | undefined;
    context?: Record<string, string | number | boolean | null> | undefined;
}, {
    message: string;
    platform: string;
    feature: "APP_STARTUP" | "AUTH" | "EVENTS" | "EVENT_REGISTRATION" | "EVENT_TICKET" | "EVENT_BROADCAST" | "DOUBTS" | "COMPETITIONS" | "NOTIFICATIONS" | "UNKNOWN";
    operation: string;
    code?: string | undefined;
    appVersion?: string | undefined;
    buildVersion?: string | undefined;
    osVersion?: string | undefined;
    severity?: "WARNING" | "ERROR" | "FATAL" | undefined;
    deviceModel?: string | undefined;
    route?: string | undefined;
    context?: Record<string, string | number | boolean | null> | undefined;
}>;
//# sourceMappingURL=index.d.ts.map