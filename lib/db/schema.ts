import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  decimal,
  pgEnum,
  uuid,
  date,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'student', 'public']);
export const programTypeEnum = pgEnum('program_type', ['self_paced', 'instructor_led', 'both']);
export const enrollmentStatusEnum = pgEnum('enrollment_status', ['active', 'completed', 'cancelled']);
export const applicationStatusEnum = pgEnum('application_status', ['pending', 'approved', 'rejected', 'waitlisted']);
export const consultationTypeEnum = pgEnum('consultation_type', ['employer', 'student']);
export const consultationStatusEnum = pgEnum('consultation_status', ['pending', 'confirmed', 'completed', 'cancelled', 'overdue']);
export const orderStatusEnum = pgEnum('order_status', ['pending', 'completed', 'failed', 'refunded']);
export const employmentTypeEnum = pgEnum('employment_type', ['full_time', 'contract', 'freelance', 'open_to_all']);
export const availabilityStatusEnum = pgEnum('availability_status', ['available', 'not_available', 'employed']);
export const visibilityEnum = pgEnum('visibility', ['public', 'private', 'employers_only']);
export const cohortStatusEnum = pgEnum('cohort_status', ['upcoming', 'active', 'completed']);
export const courseLevelEnum = pgEnum('course_level', ['beginner', 'intermediate', 'advanced']);
export const courseCategoryEnum = pgEnum('course_category', ['cad', 'fea_analysis', 'design', 'programming', 'management', 'other']);
export const courseLanguageEnum = pgEnum('course_language', ['english', 'spanish', 'french', 'german', 'other']);
export const inquiryStatusEnum = pgEnum('inquiry_status', ['new', 'contacted', 'resolved']);
export const liveSessionStatusEnum = pgEnum('live_session_status', ['upcoming', 'live', 'completed', 'cancelled']);
export const refundStatusEnum = pgEnum('refund_status', ['pending', 'approved', 'rejected', 'processed']);
export const jobStatusEnum = pgEnum('job_status', ['active', 'closed', 'expired']);
export const jobApplicationStatusEnum = pgEnum('job_application_status', ['pending', 'reviewed', 'accepted', 'rejected']);
export const notificationTypeEnum = pgEnum('notification_type', ['job_application', 'consultation_booking', 'new_user', 'new_enrollment', 'new_inquiry', 'refund_request', 'system_alert', 'candidate_interest', 'other']);

// Users table (extended from template)
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum('role').notNull().default('public'),
  avatarUrl: varchar('avatar_url', { length: 500 }),
  emailVerified: boolean('email_verified').notNull().default(false),
  // 2FA fields (optional, for future two-factor authentication support)
  totpSecret: varchar('totp_secret', { length: 255 }), // TOTP secret key for authenticator apps
  backupCodes: jsonb('backup_codes').$type<string[]>(), // Encrypted backup codes for account recovery
  twoFactorEnabled: boolean('two_factor_enabled').notNull().default(false), // 2FA activation flag
  // Feature #28: Concurrent login handling - token version to invalidate old sessions
  tokenVersion: integer('token_version').notNull().default(1), // Incremented on each login
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => ({
  emailIdx: index('users_email_idx').on(table.email),
}));

// Programs table
export const programs = pgTable('programs', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  thumbnailUrl: varchar('thumbnail_url', { length: 500 }),
  instructorAvatarUrl: varchar('instructor_avatar_url', { length: 500 }), // Feature #318: Instructor avatar image
  selfPacedPrice: decimal('self_paced_price', { precision: 10, scale: 2 }).notNull().default('0'),
  instructorLedPrice: decimal('instructor_led_price', { precision: 10, scale: 2 }).notNull().default('0'),
  type: programTypeEnum('type').notNull().default('self_paced'),
  isPublished: boolean('is_published').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  whatsIncluded: jsonb('whats_included').$type<string[]>(),
  // Feature #315: Discount pricing fields
  discountPercentage: integer('discount_percentage').notNull().default(0), // Percentage off (e.g., 50 for 50% off)
  discountValidUntil: timestamp('discount_valid_until'), // When the discount expires (null = no expiry)
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  titleIdx: index('programs_title_idx').on(table.title),
  typeIdx: index('programs_type_idx').on(table.type),
  publishedIdx: index('programs_published_idx').on(table.isPublished),
}));

// Courses table
export const courses = pgTable('courses', {
  id: uuid('id').defaultRandom().primaryKey(),
  programId: uuid('program_id').notNull().references(() => programs.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(0),
  orderIndex: integer('order_index').notNull().default(0),
  level: courseLevelEnum('level').notNull().default('beginner'),
  category: courseCategoryEnum('category').notNull().default('other'),
  language: courseLanguageEnum('language').notNull().default('english'),
  hasCertificate: boolean('has_certificate').notNull().default(true),
  learningOutcomes: jsonb('learning_outcomes').$type<string[]>(), // Feature #321: Learning outcomes for "What You Will Learn"
  // Feature #338: Course prerequisites (array of prerequisite course IDs or text requirements)
  prerequisites: jsonb('prerequisites').$type<Array<{ courseId: string } | { requirement: string }>>(),
  // Feature #336: Course rating fields (calculated from reviews)
  averageRating: decimal('average_rating', { precision: 3, scale: 2 }).notNull().default('0'), // e.g., 4.50 out of 5
  reviewCount: integer('review_count').notNull().default(0), // Number of reviews
  // Feature #396: Individual course pricing to allow selling courses separately
  price: decimal('price', { precision: 10, scale: 2 }).notNull().default('0'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  programIdIdx: index('courses_program_id_idx').on(table.programId),
  orderIdx: index('courses_order_idx').on(table.orderIndex),
  levelIdx: index('courses_level_idx').on(table.level),
  categoryIdx: index('courses_category_idx').on(table.category),
  languageIdx: index('courses_language_idx').on(table.language),
}));

// Course Reviews table (Feature #336)
export const courseReviews = pgTable('course_reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(), // 1-5 stars
  comment: text('comment'), // Optional review comment
  isVerified: boolean('is_verified').notNull().default(false), // Whether user completed the course
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  courseIdIdx: index('course_reviews_course_id_idx').on(table.courseId),
  userIdIdx: index('course_reviews_user_id_idx').on(table.userId),
  userCourseUnique: uniqueIndex('course_reviews_user_course_unique').on(table.userId, table.courseId), // One review per user per course
}));

// Modules table (Feature #319)
export const modules = pgTable('modules', {
  id: uuid('id').defaultRandom().primaryKey(),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  orderIndex: integer('order_index').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  courseIdIdx: index('modules_course_id_idx').on(table.courseId),
  orderIdx: index('modules_order_idx').on(table.orderIndex),
}));

// Lessons table
export const lessons = pgTable('lessons', {
  id: uuid('id').defaultRandom().primaryKey(),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  moduleId: uuid('module_id').references(() => modules.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content').notNull(),
  videoUrl: varchar('video_url', { length: 500 }),
  durationMinutes: integer('duration_minutes').notNull().default(0),
  orderIndex: integer('order_index').notNull().default(0),
  resources: jsonb('resources').$type<Array<{ name: string; url: string }>>(),
  // Feature #122: Draft content for auto-save functionality
  draftContent: text('draft_content'),
  draftTitle: varchar('draft_title', { length: 255 }),
  draftVideoUrl: varchar('draft_video_url', { length: 500 }),
  draftDurationMinutes: integer('draft_duration_minutes'),
  draftUpdatedAt: timestamp('draft_updated_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  courseIdIdx: index('lessons_course_id_idx').on(table.courseId),
  moduleIdIdx: index('lessons_module_id_idx').on(table.moduleId),
  orderIdx: index('lessons_order_idx').on(table.orderIndex),
}));

// Cohorts table
export const cohorts = pgTable('cohorts', {
  id: uuid('id').defaultRandom().primaryKey(),
  programId: uuid('program_id').notNull().references(() => programs.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  capacity: integer('capacity').notNull(),
  currentEnrollment: integer('current_enrollment').notNull().default(0),
  status: cohortStatusEnum('status').notNull().default('upcoming'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  programIdIdx: index('cohorts_program_id_idx').on(table.programId),
  statusIdx: index('cohorts_status_idx').on(table.status),
}));

// Enrollments table (program-level)
export const enrollments = pgTable('enrollments', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  programId: uuid('program_id').notNull().references(() => programs.id, { onDelete: 'cascade' }),
  cohortId: uuid('cohort_id').references(() => cohorts.id, { onDelete: 'set null' }),
  status: enrollmentStatusEnum('status').notNull().default('active'),
  progressPercentage: integer('progress_percentage').notNull().default(0),
  enrolledAt: timestamp('enrolled_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
}, (table) => ({
  userIdIdx: index('enrollments_user_id_idx').on(table.userId),
  programIdIdx: index('enrollments_program_id_idx').on(table.programId),
  userProgramUnique: uniqueIndex('enrollments_user_program_unique').on(table.userId, table.programId),
}));

// Course Enrollments table (Feature #399)
export const courseEnrollments = pgTable('course_enrollments', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  enrolledAt: timestamp('enrolled_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
  progressPercentage: integer('progress_percentage').notNull().default(0),
}, (table) => ({
  userIdIdx: index('course_enrollments_user_id_idx').on(table.userId),
  courseIdIdx: index('course_enrollments_course_id_idx').on(table.courseId),
  userCourseUnique: uniqueIndex('course_enrollments_user_course_unique').on(table.userId, table.courseId),
}));

// Lesson Progress table
export const lessonProgress = pgTable('lesson_progress', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: uuid('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  isCompleted: boolean('is_completed').notNull().default(false),
  completedAt: timestamp('completed_at'),
}, (table) => ({
  userLessonUnique: uniqueIndex('lesson_progress_user_lesson_unique').on(table.userId, table.lessonId),
  userIdIdx: index('lesson_progress_user_id_idx').on(table.userId),
  lessonIdIdx: index('lesson_progress_lesson_id_idx').on(table.lessonId),
}));

// Candidate Profiles table
export const candidateProfiles = pgTable('candidate_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  resumeUrl: varchar('resume_url', { length: 500 }),
  phone: varchar('phone', { length: 20 }),
  location: varchar('location', { length: 255 }),
  employmentType: employmentTypeEnum('employment_type').notNull().default('open_to_all'),
  availabilityStatus: availabilityStatusEnum('availability_status').notNull().default('available'),
  about: text('about'),
  skills: jsonb('skills').$type<string[]>().notNull(),
  experience: jsonb('experience').$type<Array<{ company: string; role: string; duration: string }>>().notNull(),
  education: jsonb('education').$type<Array<{ school: string; degree: string; year: string }>>().notNull(),
  portfolioUrl: varchar('portfolio_url', { length: 500 }),
  githubUrl: varchar('github_url', { length: 500 }),
  linkedinUrl: varchar('linkedin_url', { length: 500 }),
  isStudent: boolean('is_student').notNull().default(false),
  isGraduate: boolean('is_graduate').notNull().default(false),
  visibility: visibilityEnum('visibility').notNull().default('public'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  userIdUnique: uniqueIndex('candidate_profiles_user_id_unique').on(table.userId),
  locationIdx: index('candidate_profiles_location_idx').on(table.location),
  employmentTypeIdx: index('candidate_profiles_employment_type_idx').on(table.employmentType),
  availabilityIdx: index('candidate_profiles_availability_idx').on(table.availabilityStatus),
}));

// Applications table
export const applications = pgTable('applications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  cohortId: uuid('cohort_id').notNull().references(() => cohorts.id, { onDelete: 'cascade' }),
  status: applicationStatusEnum('status').notNull().default('pending'),
  appliedAt: timestamp('applied_at').notNull().defaultNow(),
  reviewedAt: timestamp('reviewed_at'),
  notes: text('notes'),
}, (table) => ({
  userIdIdx: index('applications_user_id_idx').on(table.userId),
  cohortIdIdx: index('applications_cohort_id_idx').on(table.cohortId),
  statusIdx: index('applications_status_idx').on(table.status),
  // Unique constraint to prevent duplicate applications (race condition protection)
  userCohortUnique: uniqueIndex('applications_user_cohort_unique').on(table.userId, table.cohortId),
}));

// Consultations table
export const consultations = pgTable('consultations', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: consultationTypeEnum('type').notNull(),
  topic: varchar('topic', { length: 255 }).notNull(),
  preferredDate: date('preferred_date').notNull(),
  preferredTime: varchar('preferred_time', { length: 50 }).notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(30),
  status: consultationStatusEnum('status').notNull().default('pending'),
  paymentId: varchar('payment_id', { length: 255 }),
  notes: text('notes'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('consultations_user_id_idx').on(table.userId),
  statusIdx: index('consultations_status_idx').on(table.status),
}));

// Orders table
export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  programId: uuid('program_id').notNull().references(() => programs.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('USD'),
  stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }).unique(),
  status: orderStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('orders_user_id_idx').on(table.userId),
  programIdIdx: index('orders_program_id_idx').on(table.programId),
  stripePaymentIntentIdx: uniqueIndex('orders_stripe_payment_intent_idx').on(table.stripePaymentIntentId),
}));

// Refunds table - Feature #95
export const refunds = pgTable('refunds', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  reason: text('reason').notNull(),
  status: refundStatusEnum('status').notNull().default('pending'),
  adminNotes: text('admin_notes'),
  stripeRefundId: varchar('stripe_refund_id', { length: 255 }), // Stripe refund ID if processed
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  orderIdIdx: index('refunds_order_id_idx').on(table.orderId),
  userIdIdx: index('refunds_user_id_idx').on(table.userId),
  statusIdx: index('refunds_status_idx').on(table.status),
  stripeRefundIdx: uniqueIndex('refunds_stripe_refund_idx').on(table.stripeRefundId),
}));

// Certificates table
export const certificates = pgTable('certificates', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  programId: uuid('program_id').notNull().references(() => programs.id, { onDelete: 'cascade' }),
  certificateUrl: varchar('certificate_url', { length: 500 }).notNull(),
  issuedAt: timestamp('issued_at').notNull().defaultNow(),
}, (table) => ({
  userProgramUnique: uniqueIndex('certificates_user_program_unique').on(table.userId, table.programId),
  userIdIdx: index('certificates_user_id_idx').on(table.userId),
}));

// Saved Candidates table
export const savedCandidates = pgTable('saved_candidates', {
  id: uuid('id').defaultRandom().primaryKey(),
  employerId: uuid('employer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  candidateId: uuid('candidate_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  employerCandidateUnique: uniqueIndex('saved_candidates_employer_candidate_unique').on(table.employerId, table.candidateId),
}));

// Saved Courses table (wishlist)
export const savedCourses = pgTable('saved_courses', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userCourseUnique: uniqueIndex('saved_courses_user_course_unique').on(table.userId, table.courseId),
}));

// Employer Inquiries table
export const employerInquiries = pgTable('employer_inquiries', {
  id: uuid('id').defaultRandom().primaryKey(),
  companyName: varchar('company_name', { length: 255 }).notNull(),
  contactPerson: varchar('contact_person', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  requirements: text('requirements').notNull(),
  status: inquiryStatusEnum('status').notNull().default('new'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  statusIdx: index('employer_inquiries_status_idx').on(table.status),
  createdAtIdx: index('employer_inquiries_created_at_idx').on(table.createdAt),
}));

// Contact Messages table (general inquiries from home page)
export const contactMessages = pgTable('contact_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  message: text('message').notNull(),
  status: inquiryStatusEnum('status').notNull().default('new'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  statusIdx: index('contact_messages_status_idx').on(table.status),
  createdAtIdx: index('contact_messages_created_at_idx').on(table.createdAt),
}));

// Activity Logs table
export const activityLogs = pgTable('activity_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  action: varchar('action', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('activity_logs_user_id_idx').on(table.userId),
  createdAtIdx: index('activity_logs_created_at_idx').on(table.createdAt),
}));

// One-time success tokens table (prevents form resubmission)
export const successTokens = pgTable('success_tokens', {
  id: uuid('id').defaultRandom().primaryKey(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id, { onDelete: 'cascade' }),
  stripeSessionId: varchar('stripe_session_id', { length: 255 }).notNull(),
  consumed: boolean('consumed').notNull().default(false),
  consumedAt: timestamp('consumed_at'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  tokenIdx: uniqueIndex('success_tokens_token_unique').on(table.token),
  userIdIdx: index('success_tokens_user_id_idx').on(table.userId),
  enrollmentIdIdx: index('success_tokens_enrollment_id_idx').on(table.enrollmentId),
  sessionIdIdx: index('success_tokens_session_id_idx').on(table.stripeSessionId),
  consumedIdx: index('success_tokens_consumed_idx').on(table.consumed),
  expiresAtIdx: index('success_tokens_expires_at_idx').on(table.expiresAt),
}));

// Password reset tokens table
export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: uuid('id').defaultRandom().primaryKey(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at').notNull(),
  consumed: boolean('consumed').notNull().default(false),
  consumedAt: timestamp('consumed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  tokenIdx: uniqueIndex('password_reset_tokens_token_unique').on(table.token),
  userIdIdx: index('password_reset_tokens_user_id_idx').on(table.userId),
  expiresAtIdx: index('password_reset_tokens_expires_at_idx').on(table.expiresAt),
  consumedIdx: index('password_reset_tokens_consumed_idx').on(table.consumed),
}));

// Live Sessions table
export const liveSessions = pgTable('live_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  cohortId: uuid('cohort_id').notNull().references(() => cohorts.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  sessionDate: timestamp('session_date').notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(60),
  meetingUrl: varchar('meeting_url', { length: 500 }),
  status: liveSessionStatusEnum('status').notNull().default('upcoming'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  cohortIdIdx: index('live_sessions_cohort_id_idx').on(table.cohortId),
  sessionDateIdx: index('live_sessions_session_date_idx').on(table.sessionDate),
  statusIdx: index('live_sessions_status_idx').on(table.status),
}));

// Jobs table (Feature #392)
export const jobs = pgTable('jobs', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  company: varchar('company', { length: 255 }).notNull(),
  location: varchar('location', { length: 255 }).notNull(),
  employmentType: employmentTypeEnum('employment_type').notNull().default('full_time'),
  description: text('description').notNull(),
  requirements: text('requirements').notNull(),
  salaryMin: decimal('salary_min', { precision: 10, scale: 2 }),
  salaryMax: decimal('salary_max', { precision: 10, scale: 2 }),
  applicationUrl: varchar('application_url', { length: 500 }),
  applicationEmail: varchar('application_email', { length: 255 }),
  status: jobStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  statusIdx: index('jobs_status_idx').on(table.status),
  employmentTypeIdx: index('jobs_employment_type_idx').on(table.employmentType),
  locationIdx: index('jobs_location_idx').on(table.location),
  companyIdx: index('jobs_company_idx').on(table.company),
}));

// Job Applications table (Feature #408)
export const jobApplications = pgTable('job_applications', {
  id: uuid('id').defaultRandom().primaryKey(),
  jobId: uuid('job_id').notNull().references(() => jobs.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  applicantName: varchar('applicant_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  resumeUrl: varchar('resume_url', { length: 500 }),
  coverLetter: text('cover_letter'),
  status: jobApplicationStatusEnum('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  statusIdx: index('job_applications_status_idx').on(table.status),
  jobIdIdx: index('job_applications_job_id_idx').on(table.jobId),
  userIdIdx: index('job_applications_user_id_idx').on(table.userId),
  createdAtIdx: index('job_applications_created_at_idx').on(table.createdAt),
}));

// Notifications table (Feature #411)
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: notificationTypeEnum('type').notNull().default('other'),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  relatedEntityType: varchar('related_entity_type', { length: 50 }),
  relatedEntityId: uuid('related_entity_id'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('notifications_user_id_idx').on(table.userId),
  isReadIdx: index('notifications_is_read_idx').on(table.isRead),
  createdAtIdx: index('notifications_created_at_idx').on(table.createdAt),
  typeIdx: index('notifications_type_idx').on(table.type),
  userReadIdx: index('notifications_user_read_idx').on(table.userId, table.isRead, table.createdAt),
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  enrollments: many(enrollments),
  courseEnrollments: many(courseEnrollments), // Feature #399
  lessonProgress: many(lessonProgress),
  candidateProfile: many(candidateProfiles),
  applications: many(applications),
  consultations: many(consultations),
  orders: many(orders),
  certificates: many(certificates),
  savedCandidates: many(savedCandidates),
  savedCourses: many(savedCourses), // Feature #337
  activityLogs: many(activityLogs),
  successTokens: many(successTokens),
  passwordResetTokens: many(passwordResetTokens),
  courseReviews: many(courseReviews), // Feature #336
  jobApplications: many(jobApplications), // Feature #408
  notifications: many(notifications), // Feature #411
}));

export const programsRelations = relations(programs, ({ many }) => ({
  courses: many(courses),
  cohorts: many(cohorts),
  enrollments: many(enrollments),
  orders: many(orders),
  certificates: many(certificates),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  program: one(programs, {
    fields: [courses.programId],
    references: [programs.id],
  }),
  modules: many(modules),
  lessons: many(lessons),
  reviews: many(courseReviews), // Feature #336
  savedCourses: many(savedCourses), // Feature #337
  courseEnrollments: many(courseEnrollments), // Feature #399
}));

export const courseReviewsRelations = relations(courseReviews, ({ one }) => ({
  course: one(courses, {
    fields: [courseReviews.courseId],
    references: [courses.id],
  }),
  user: one(users, {
    fields: [courseReviews.userId],
    references: [users.id],
  }),
}));

export const modulesRelations = relations(modules, ({ one, many }) => ({
  course: one(courses, {
    fields: [modules.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
  module: one(modules, {
    fields: [lessons.moduleId],
    references: [modules.id],
  }),
  progress: many(lessonProgress),
}));

export const cohortsRelations = relations(cohorts, ({ one, many }) => ({
  program: one(programs, {
    fields: [cohorts.programId],
    references: [programs.id],
  }),
  applications: many(applications),
  enrollments: many(enrollments),
  liveSessions: many(liveSessions),
}));

export const enrollmentsRelations = relations(enrollments, ({ one, many }) => ({
  user: one(users, {
    fields: [enrollments.userId],
    references: [users.id],
  }),
  program: one(programs, {
    fields: [enrollments.programId],
    references: [programs.id],
  }),
  cohort: one(cohorts, {
    fields: [enrollments.cohortId],
    references: [cohorts.id],
  }),
  successTokens: many(successTokens),
}));

// Course Enrollments relations (Feature #399)
export const courseEnrollmentsRelations = relations(courseEnrollments, ({ one }) => ({
  user: one(users, {
    fields: [courseEnrollments.userId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [courseEnrollments.courseId],
    references: [courses.id],
  }),
}));

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  user: one(users, {
    fields: [lessonProgress.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [lessonProgress.lessonId],
    references: [lessons.id],
  }),
}));

export const candidateProfilesRelations = relations(candidateProfiles, ({ one }) => ({
  user: one(users, {
    fields: [candidateProfiles.userId],
    references: [users.id],
  }),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  user: one(users, {
    fields: [applications.userId],
    references: [users.id],
  }),
  cohort: one(cohorts, {
    fields: [applications.cohortId],
    references: [cohorts.id],
  }),
}));

export const consultationsRelations = relations(consultations, ({ one }) => ({
  user: one(users, {
    fields: [consultations.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  program: one(programs, {
    fields: [orders.programId],
    references: [programs.id],
  }),
  refunds: many(refunds),
}));

export const refundsRelations = relations(refunds, ({ one }) => ({
  order: one(orders, {
    fields: [refunds.orderId],
    references: [orders.id],
  }),
  user: one(users, {
    fields: [refunds.userId],
    references: [users.id],
  }),
}));

export const certificatesRelations = relations(certificates, ({ one }) => ({
  user: one(users, {
    fields: [certificates.userId],
    references: [users.id],
  }),
  program: one(programs, {
    fields: [certificates.programId],
    references: [programs.id],
  }),
}));

export const savedCandidatesRelations = relations(savedCandidates, ({ one }) => ({
  employer: one(users, {
    fields: [savedCandidates.employerId],
    references: [users.id],
  }),
  candidate: one(users, {
    fields: [savedCandidates.candidateId],
    references: [users.id],
  }),
}));

export const savedCoursesRelations = relations(savedCourses, ({ one }) => ({
  user: one(users, {
    fields: [savedCourses.userId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [savedCourses.courseId],
    references: [courses.id],
  }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

export const liveSessionsRelations = relations(liveSessions, ({ one }) => ({
  cohort: one(cohorts, {
    fields: [liveSessions.cohortId],
    references: [cohorts.id],
  }),
}));

// Jobs relations
export const jobsRelations = relations(jobs, ({ many }) => ({
  applications: many(jobApplications),
}));

// Job Applications relations (Feature #408)
export const jobApplicationsRelations = relations(jobApplications, ({ one }) => ({
  job: one(jobs, {
    fields: [jobApplications.jobId],
    references: [jobs.id],
  }),
  user: one(users, {
    fields: [jobApplications.userId],
    references: [users.id],
  }),
}));

// Notifications relations (Feature #411)
export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

// Types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;
export type Module = typeof modules.$inferSelect;
export type NewModule = typeof modules.$inferInsert;
export type Lesson = typeof lessons.$inferSelect;
export type NewLesson = typeof lessons.$inferInsert;
export type Cohort = typeof cohorts.$inferSelect;
export type NewCohort = typeof cohorts.$inferInsert;
export type Enrollment = typeof enrollments.$inferSelect;
export type NewEnrollment = typeof enrollments.$inferInsert;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type NewLessonProgress = typeof lessonProgress.$inferInsert;
export type CandidateProfile = typeof candidateProfiles.$inferSelect;
export type NewCandidateProfile = typeof candidateProfiles.$inferInsert;
export type Application = typeof applications.$inferSelect;
export type NewApplication = typeof applications.$inferInsert;
export type Consultation = typeof consultations.$inferSelect;
export type NewConsultation = typeof consultations.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type Refund = typeof refunds.$inferSelect;
export type NewRefund = typeof refunds.$inferInsert;
export type Certificate = typeof certificates.$inferSelect;
export type NewCertificate = typeof certificates.$inferInsert;
export type SavedCandidate = typeof savedCandidates.$inferSelect;
export type NewSavedCandidate = typeof savedCandidates.$inferInsert;
export type SavedCourse = typeof savedCourses.$inferSelect; // Feature #337
export type NewSavedCourse = typeof savedCourses.$inferInsert; // Feature #337
export type EmployerInquiry = typeof employerInquiries.$inferSelect;
export type NewEmployerInquiry = typeof employerInquiries.$inferInsert;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;
export type SuccessToken = typeof successTokens.$inferSelect;
export type NewSuccessToken = typeof successTokens.$inferInsert;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert;
export type LiveSession = typeof liveSessions.$inferSelect;
export type NewLiveSession = typeof liveSessions.$inferInsert;
export type CourseReview = typeof courseReviews.$inferSelect;
export type NewCourseReview = typeof courseReviews.$inferInsert;
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type JobApplication = typeof jobApplications.$inferSelect;
export type NewJobApplication = typeof jobApplications.$inferInsert;
export type CourseEnrollment = typeof courseEnrollments.$inferSelect;
export type NewCourseEnrollment = typeof courseEnrollments.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

// System Settings table (for admin-configurable platform settings)
export const systemSettings = pgTable('system_settings', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 100 }).notNull().unique(),
  value: text('value').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  description: text('description'),
  updatedAt: timestamp('updated_at').defaultNow(),
  updatedBy: uuid('updated_by').references(() => users.id),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type NewSystemSetting = typeof systemSettings.$inferInsert;
