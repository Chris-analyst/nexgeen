import { pgTable, index, foreignKey, uuid, varchar, date, integer, text, timestamp, uniqueIndex, unique, numeric, boolean, jsonb, serial, check, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const applicationStatus = pgEnum("application_status", ['pending', 'approved', 'rejected', 'waitlisted'])
export const availabilityStatus = pgEnum("availability_status", ['available', 'not_available', 'employed'])
export const cohortStatus = pgEnum("cohort_status", ['upcoming', 'active', 'completed'])
export const consultationStatus = pgEnum("consultation_status", ['pending', 'confirmed', 'completed', 'cancelled'])
export const consultationType = pgEnum("consultation_type", ['employer', 'student'])
export const courseCategory = pgEnum("course_category", ['cad', 'fea_analysis', 'design', 'programming', 'management', 'other'])
export const courseLanguage = pgEnum("course_language", ['english', 'spanish', 'french', 'german', 'other'])
export const courseLevel = pgEnum("course_level", ['beginner', 'intermediate', 'advanced'])
export const employmentType = pgEnum("employment_type", ['full_time', 'contract', 'freelance', 'open_to_all'])
export const enrollmentStatus = pgEnum("enrollment_status", ['active', 'completed', 'cancelled'])
export const inquiryStatus = pgEnum("inquiry_status", ['new', 'contacted', 'resolved'])
export const jobApplicationStatus = pgEnum("job_application_status", ['pending', 'reviewed', 'accepted', 'rejected'])
export const jobStatus = pgEnum("job_status", ['active', 'closed', 'expired'])
export const liveSessionStatus = pgEnum("live_session_status", ['upcoming', 'live', 'completed', 'cancelled'])
export const notificationType = pgEnum("notification_type", ['job_application', 'consultation_booking', 'new_user', 'new_enrollment', 'new_inquiry', 'refund_request', 'system_alert', 'other', 'candidate_interest'])
export const orderStatus = pgEnum("order_status", ['pending', 'completed', 'failed', 'refunded'])
export const programType = pgEnum("program_type", ['self_paced', 'instructor_led', 'both'])
export const refundStatus = pgEnum("refund_status", ['pending', 'approved', 'rejected', 'processed'])
export const userRole = pgEnum("user_role", ['admin', 'student', 'public'])
export const visibility = pgEnum("visibility", ['public', 'private', 'employers_only'])


export const consultations = pgTable("consultations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	type: consultationType().notNull(),
	topic: varchar({ length: 255 }).notNull(),
	preferredDate: date("preferred_date").notNull(),
	preferredTime: varchar("preferred_time", { length: 50 }).notNull(),
	durationMinutes: integer("duration_minutes").default(30).notNull(),
	status: consultationStatus().default('pending').notNull(),
	paymentId: varchar("payment_id", { length: 255 }),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("consultations_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("consultations_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "consultations_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const orders = pgTable("orders", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	programId: uuid("program_id").notNull(),
	amount: numeric({ precision: 10, scale:  2 }).notNull(),
	currency: varchar({ length: 3 }).default('USD').notNull(),
	stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
	status: orderStatus().default('pending').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("orders_program_id_idx").using("btree", table.programId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("orders_stripe_payment_intent_idx").using("btree", table.stripePaymentIntentId.asc().nullsLast().op("text_ops")),
	index("orders_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "orders_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.programId],
			foreignColumns: [programs.id],
			name: "orders_program_id_programs_id_fk"
		}).onDelete("cascade"),
	unique("orders_stripe_payment_intent_id_unique").on(table.stripePaymentIntentId),
]);

export const certificates = pgTable("certificates", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	programId: uuid("program_id").notNull(),
	certificateUrl: varchar("certificate_url", { length: 500 }).notNull(),
	issuedAt: timestamp("issued_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("certificates_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("certificates_user_program_unique").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.programId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "certificates_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.programId],
			foreignColumns: [programs.id],
			name: "certificates_program_id_programs_id_fk"
		}).onDelete("cascade"),
]);

export const savedCandidates = pgTable("saved_candidates", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	employerId: uuid("employer_id").notNull(),
	candidateId: uuid("candidate_id").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("saved_candidates_employer_candidate_unique").using("btree", table.employerId.asc().nullsLast().op("uuid_ops"), table.candidateId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.employerId],
			foreignColumns: [users.id],
			name: "saved_candidates_employer_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.candidateId],
			foreignColumns: [users.id],
			name: "saved_candidates_candidate_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const employerInquiries = pgTable("employer_inquiries", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	companyName: varchar("company_name", { length: 255 }).notNull(),
	contactPerson: varchar("contact_person", { length: 255 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	phone: varchar({ length: 20 }),
	requirements: text().notNull(),
	status: inquiryStatus().default('new').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("employer_inquiries_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("employer_inquiries_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
]);

export const users = pgTable("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: varchar({ length: 100 }),
	email: varchar({ length: 255 }).notNull(),
	passwordHash: text("password_hash").notNull(),
	role: userRole().default('public').notNull(),
	avatarUrl: varchar("avatar_url", { length: 500 }),
	emailVerified: boolean("email_verified").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { mode: 'string' }),
	totpSecret: varchar("totp_secret", { length: 255 }),
	backupCodes: jsonb("backup_codes"),
	twoFactorEnabled: boolean("two_factor_enabled").default(false).notNull(),
	tokenVersion: integer("token_version").default(1).notNull(),
}, (table) => [
	index("users_email_idx").using("btree", table.email.asc().nullsLast().op("text_ops")),
	unique("users_email_unique").on(table.email),
]);

export const courses = pgTable("courses", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	programId: uuid("program_id").notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text().notNull(),
	durationMinutes: integer("duration_minutes").default(0).notNull(),
	orderIndex: integer("order_index").default(0).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	level: courseLevel().default('beginner').notNull(),
	category: courseCategory().default('other').notNull(),
	language: courseLanguage().default('english').notNull(),
	hasCertificate: boolean("has_certificate").default(true).notNull(),
	learningOutcomes: jsonb("learning_outcomes"),
	averageRating: numeric("average_rating", { precision: 10, scale:  2 }).default('0').notNull(),
	reviewCount: integer("review_count").default(0).notNull(),
	prerequisites: jsonb(),
	price: numeric({ precision: 10, scale:  2 }).default('0').notNull(),
}, (table) => [
	index("courses_category_idx").using("btree", table.category.asc().nullsLast().op("enum_ops")),
	index("courses_language_idx").using("btree", table.language.asc().nullsLast().op("enum_ops")),
	index("courses_learning_outcomes_idx").using("gin", table.learningOutcomes.asc().nullsLast().op("jsonb_ops")),
	index("courses_level_idx").using("btree", table.level.asc().nullsLast().op("enum_ops")),
	index("courses_order_idx").using("btree", table.orderIndex.asc().nullsLast().op("int4_ops")),
	index("courses_program_id_idx").using("btree", table.programId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.programId],
			foreignColumns: [programs.id],
			name: "courses_program_id_programs_id_fk"
		}).onDelete("cascade"),
]);

export const programs = pgTable("programs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text().notNull(),
	thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
	selfPacedPrice: numeric("self_paced_price", { precision: 10, scale:  2 }).default('0').notNull(),
	instructorLedPrice: numeric("instructor_led_price", { precision: 10, scale:  2 }).default('0').notNull(),
	type: programType().default('self_paced').notNull(),
	isPublished: boolean("is_published").default(false).notNull(),
	isFeatured: boolean("is_featured").default(false).notNull(),
	whatsIncluded: jsonb("whats_included"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	discountPercentage: integer("discount_percentage").default(0).notNull(),
	discountValidUntil: timestamp("discount_valid_until", { mode: 'string' }),
	instructorAvatarUrl: varchar("instructor_avatar_url", { length: 500 }),
}, (table) => [
	index("programs_published_idx").using("btree", table.isPublished.asc().nullsLast().op("bool_ops")),
	index("programs_title_idx").using("btree", table.title.asc().nullsLast().op("text_ops")),
	index("programs_type_idx").using("btree", table.type.asc().nullsLast().op("enum_ops")),
]);

export const cohorts = pgTable("cohorts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	programId: uuid("program_id").notNull(),
	name: varchar({ length: 255 }).notNull(),
	startDate: date("start_date").notNull(),
	endDate: date("end_date").notNull(),
	capacity: integer().notNull(),
	currentEnrollment: integer("current_enrollment").default(0).notNull(),
	status: cohortStatus().default('upcoming').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("cohorts_program_id_idx").using("btree", table.programId.asc().nullsLast().op("uuid_ops")),
	index("cohorts_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.programId],
			foreignColumns: [programs.id],
			name: "cohorts_program_id_programs_id_fk"
		}).onDelete("cascade"),
]);

export const enrollments = pgTable("enrollments", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	programId: uuid("program_id").notNull(),
	cohortId: uuid("cohort_id"),
	status: enrollmentStatus().default('active').notNull(),
	progressPercentage: integer("progress_percentage").default(0).notNull(),
	enrolledAt: timestamp("enrolled_at", { mode: 'string' }).defaultNow().notNull(),
	completedAt: timestamp("completed_at", { mode: 'string' }),
}, (table) => [
	index("enrollments_program_id_idx").using("btree", table.programId.asc().nullsLast().op("uuid_ops")),
	index("enrollments_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("enrollments_user_program_unique").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.programId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "enrollments_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.programId],
			foreignColumns: [programs.id],
			name: "enrollments_program_id_programs_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.cohortId],
			foreignColumns: [cohorts.id],
			name: "enrollments_cohort_id_cohorts_id_fk"
		}).onDelete("set null"),
]);

export const lessons = pgTable("lessons", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	courseId: uuid("course_id").notNull(),
	title: varchar({ length: 255 }).notNull(),
	content: text().notNull(),
	videoUrl: varchar("video_url", { length: 500 }),
	durationMinutes: integer("duration_minutes").default(0).notNull(),
	orderIndex: integer("order_index").default(0).notNull(),
	resources: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	moduleId: uuid("module_id"),
	draftContent: text("draft_content"),
	draftTitle: varchar("draft_title", { length: 255 }),
	draftVideoUrl: varchar("draft_video_url", { length: 500 }),
	draftDurationMinutes: integer("draft_duration_minutes"),
	draftUpdatedAt: timestamp("draft_updated_at", { mode: 'string' }),
}, (table) => [
	index("lessons_course_id_idx").using("btree", table.courseId.asc().nullsLast().op("uuid_ops")),
	index("lessons_draft_updated_at_idx").using("btree", table.draftUpdatedAt.asc().nullsLast().op("timestamp_ops")),
	index("lessons_module_id_idx").using("btree", table.moduleId.asc().nullsLast().op("uuid_ops")),
	index("lessons_order_idx").using("btree", table.orderIndex.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.courseId],
			foreignColumns: [courses.id],
			name: "lessons_course_id_courses_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.moduleId],
			foreignColumns: [modules.id],
			name: "lessons_module_id_fkey"
		}).onDelete("set null"),
]);

export const lessonProgress = pgTable("lesson_progress", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	lessonId: uuid("lesson_id").notNull(),
	isCompleted: boolean("is_completed").default(false).notNull(),
	completedAt: timestamp("completed_at", { mode: 'string' }),
}, (table) => [
	index("lesson_progress_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("uuid_ops")),
	index("lesson_progress_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("lesson_progress_user_lesson_unique").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.lessonId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "lesson_progress_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.lessonId],
			foreignColumns: [lessons.id],
			name: "lesson_progress_lesson_id_lessons_id_fk"
		}).onDelete("cascade"),
]);

export const candidateProfiles = pgTable("candidate_profiles", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	resumeUrl: varchar("resume_url", { length: 500 }),
	phone: varchar({ length: 20 }),
	location: varchar({ length: 255 }),
	employmentType: employmentType("employment_type").default('open_to_all').notNull(),
	availabilityStatus: availabilityStatus("availability_status").default('available').notNull(),
	about: text(),
	skills: jsonb().default([]).notNull(),
	experience: jsonb().default([]).notNull(),
	education: jsonb().default([]).notNull(),
	portfolioUrl: varchar("portfolio_url", { length: 500 }),
	githubUrl: varchar("github_url", { length: 500 }),
	linkedinUrl: varchar("linkedin_url", { length: 500 }),
	isStudent: boolean("is_student").default(false).notNull(),
	isGraduate: boolean("is_graduate").default(false).notNull(),
	visibility: visibility().default('public').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("candidate_profiles_availability_idx").using("btree", table.availabilityStatus.asc().nullsLast().op("enum_ops")),
	index("candidate_profiles_employment_type_idx").using("btree", table.employmentType.asc().nullsLast().op("enum_ops")),
	index("candidate_profiles_location_idx").using("btree", table.location.asc().nullsLast().op("text_ops")),
	uniqueIndex("candidate_profiles_user_id_unique").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "candidate_profiles_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const applications = pgTable("applications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	cohortId: uuid("cohort_id").notNull(),
	status: applicationStatus().default('pending').notNull(),
	appliedAt: timestamp("applied_at", { mode: 'string' }).defaultNow().notNull(),
	reviewedAt: timestamp("reviewed_at", { mode: 'string' }),
	notes: text(),
}, (table) => [
	index("applications_cohort_id_idx").using("btree", table.cohortId.asc().nullsLast().op("uuid_ops")),
	index("applications_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("applications_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "applications_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.cohortId],
			foreignColumns: [cohorts.id],
			name: "applications_cohort_id_cohorts_id_fk"
		}).onDelete("cascade"),
	unique("applications_user_cohort_unique").on(table.userId, table.cohortId),
]);

export const activityLogs = pgTable("activity_logs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id"),
	action: varchar({ length: 100 }).notNull(),
	entityType: varchar("entity_type", { length: 50 }).notNull(),
	entityId: uuid("entity_id").notNull(),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("activity_logs_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("activity_logs_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "activity_logs_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const drizzleMigrations = pgTable("drizzle_migrations", {
	id: serial().primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	name: text().notNull(),
	hash: text().notNull(),
	createdBy: text("created_by").default('unknown'),
});

export const successTokens = pgTable("success_tokens", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	token: varchar({ length: 255 }).notNull(),
	userId: uuid("user_id").notNull(),
	enrollmentId: uuid("enrollment_id").notNull(),
	stripeSessionId: varchar("stripe_session_id", { length: 255 }).notNull(),
	consumed: boolean().default(false).notNull(),
	consumedAt: timestamp("consumed_at", { mode: 'string' }),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("success_tokens_consumed_idx").using("btree", table.consumed.asc().nullsLast().op("bool_ops")),
	index("success_tokens_enrollment_id_idx").using("btree", table.enrollmentId.asc().nullsLast().op("uuid_ops")),
	index("success_tokens_expires_at_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamp_ops")),
	index("success_tokens_session_id_idx").using("btree", table.stripeSessionId.asc().nullsLast().op("text_ops")),
	index("success_tokens_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "success_tokens_user_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.enrollmentId],
			foreignColumns: [enrollments.id],
			name: "success_tokens_enrollment_id_fkey"
		}).onDelete("cascade"),
	unique("success_tokens_token_key").on(table.token),
]);

export const passwordResetTokens = pgTable("password_reset_tokens", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	token: varchar({ length: 255 }).notNull(),
	userId: uuid("user_id").notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	consumed: boolean().default(false).notNull(),
	consumedAt: timestamp("consumed_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("password_reset_tokens_consumed_idx").using("btree", table.consumed.asc().nullsLast().op("bool_ops")),
	index("password_reset_tokens_expires_at_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamp_ops")),
	uniqueIndex("password_reset_tokens_token_unique").using("btree", table.token.asc().nullsLast().op("text_ops")),
	index("password_reset_tokens_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "password_reset_tokens_user_id_fkey"
		}).onDelete("cascade"),
	unique("password_reset_tokens_token_key").on(table.token),
]);

export const liveSessions = pgTable("live_sessions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	cohortId: uuid("cohort_id").notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	sessionDate: timestamp("session_date", { mode: 'string' }).notNull(),
	durationMinutes: integer("duration_minutes").default(60).notNull(),
	meetingUrl: varchar("meeting_url", { length: 500 }),
	status: liveSessionStatus().default('upcoming').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("live_sessions_cohort_id_idx").using("btree", table.cohortId.asc().nullsLast().op("uuid_ops")),
	index("live_sessions_session_date_idx").using("btree", table.sessionDate.asc().nullsLast().op("timestamp_ops")),
	index("live_sessions_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.cohortId],
			foreignColumns: [cohorts.id],
			name: "live_sessions_cohort_id_fkey"
		}).onDelete("cascade"),
]);

export const modules = pgTable("modules", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	courseId: uuid("course_id").notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	orderIndex: integer("order_index").default(0).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("modules_course_id_idx").using("btree", table.courseId.asc().nullsLast().op("uuid_ops")),
	index("modules_order_idx").using("btree", table.orderIndex.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.courseId],
			foreignColumns: [courses.id],
			name: "modules_course_id_fkey"
		}).onDelete("cascade"),
]);

export const courseReviews = pgTable("course_reviews", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	courseId: uuid("course_id").notNull(),
	userId: uuid("user_id").notNull(),
	rating: integer().notNull(),
	comment: text(),
	isVerified: boolean("is_verified").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("course_reviews_course_id_idx").using("btree", table.courseId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("course_reviews_user_course_unique").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.courseId.asc().nullsLast().op("uuid_ops")),
	index("course_reviews_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.courseId],
			foreignColumns: [courses.id],
			name: "course_reviews_course_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "course_reviews_user_id_fkey"
		}).onDelete("cascade"),
	check("course_reviews_rating_check", sql`(rating >= 1) AND (rating <= 5)`),
]);

export const savedCourses = pgTable("saved_courses", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	courseId: uuid("course_id").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "saved_courses_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.courseId],
			foreignColumns: [courses.id],
			name: "saved_courses_course_id_courses_id_fk"
		}).onDelete("cascade"),
	unique("saved_courses_user_course_unique").on(table.userId, table.courseId),
]);

export const refunds = pgTable("refunds", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	userId: uuid("user_id").notNull(),
	amount: numeric({ precision: 10, scale:  2 }).notNull(),
	reason: text().notNull(),
	status: refundStatus().default('pending').notNull(),
	adminNotes: text("admin_notes"),
	stripeRefundId: varchar("stripe_refund_id", { length: 255 }),
	processedAt: timestamp("processed_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("refunds_order_id_idx").using("btree", table.orderId.asc().nullsLast().op("uuid_ops")),
	index("refunds_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	uniqueIndex("refunds_stripe_refund_idx").using("btree", table.stripeRefundId.asc().nullsLast().op("text_ops")),
	index("refunds_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "refunds_order_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "refunds_user_id_fkey"
		}).onDelete("cascade"),
	unique("refunds_stripe_refund_id_key").on(table.stripeRefundId),
]);

export const courseEnrollments = pgTable("course_enrollments", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	courseId: uuid("course_id").notNull(),
	enrolledAt: timestamp("enrolled_at", { mode: 'string' }).defaultNow().notNull(),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	progressPercentage: integer("progress_percentage").default(0).notNull(),
}, (table) => [
	index("course_enrollments_course_id_idx").using("btree", table.courseId.asc().nullsLast().op("uuid_ops")),
	index("course_enrollments_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "course_enrollments_user_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.courseId],
			foreignColumns: [courses.id],
			name: "course_enrollments_course_id_fkey"
		}).onDelete("cascade"),
	unique("course_enrollments_user_course_unique").on(table.userId, table.courseId),
]);

export const jobs = pgTable("jobs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	title: varchar({ length: 255 }).notNull(),
	company: varchar({ length: 255 }).notNull(),
	location: varchar({ length: 255 }).notNull(),
	employmentType: employmentType("employment_type").default('full_time').notNull(),
	description: text().notNull(),
	requirements: text().notNull(),
	salaryMin: numeric("salary_min", { precision: 10, scale:  2 }),
	salaryMax: numeric("salary_max", { precision: 10, scale:  2 }),
	applicationUrl: varchar("application_url", { length: 500 }),
	applicationEmail: varchar("application_email", { length: 255 }),
	status: jobStatus().default('active').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("jobs_company_idx").using("btree", table.company.asc().nullsLast().op("text_ops")),
	index("jobs_employment_type_idx").using("btree", table.employmentType.asc().nullsLast().op("enum_ops")),
	index("jobs_location_idx").using("btree", table.location.asc().nullsLast().op("text_ops")),
	index("jobs_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
]);

export const jobApplications = pgTable("job_applications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	jobId: uuid("job_id").notNull(),
	userId: uuid("user_id"),
	applicantName: varchar("applicant_name", { length: 255 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	resumeUrl: varchar("resume_url", { length: 500 }),
	coverLetter: text("cover_letter"),
	status: jobApplicationStatus().default('pending').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("job_applications_created_at_idx").using("btree", table.createdAt.desc().nullsFirst().op("timestamp_ops")),
	index("job_applications_job_id_idx").using("btree", table.jobId.asc().nullsLast().op("uuid_ops")),
	index("job_applications_status_idx").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("job_applications_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.jobId],
			foreignColumns: [jobs.id],
			name: "job_applications_job_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "job_applications_user_id_fkey"
		}).onDelete("set null"),
]);

export const notifications = pgTable("notifications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	type: notificationType().default('other').notNull(),
	title: varchar({ length: 255 }).notNull(),
	message: text().notNull(),
	relatedEntityType: varchar("related_entity_type", { length: 50 }),
	relatedEntityId: uuid("related_entity_id"),
	isRead: boolean("is_read").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("notifications_created_at_idx").using("btree", table.createdAt.desc().nullsFirst().op("timestamp_ops")),
	index("notifications_is_read_idx").using("btree", table.isRead.asc().nullsLast().op("bool_ops")),
	index("notifications_type_idx").using("btree", table.type.asc().nullsLast().op("enum_ops")),
	index("notifications_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	index("notifications_user_read_idx").using("btree", table.userId.asc().nullsLast().op("timestamp_ops"), table.isRead.asc().nullsLast().op("uuid_ops"), table.createdAt.desc().nullsFirst().op("timestamp_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "notifications_user_id_fkey"
		}).onDelete("cascade"),
]);

export const contactMessages = pgTable("contact_messages", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: varchar({ length: 255 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	message: text().notNull(),
	status: varchar({ length: 50 }).default('new').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("contact_messages_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("contact_messages_status_idx").using("btree", table.status.asc().nullsLast().op("text_ops")),
	check("contact_messages_status_check", sql`(status)::text = ANY ((ARRAY['new'::character varying, 'contacted'::character varying, 'resolved'::character varying])::text[])`),
]);
