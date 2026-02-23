import { relations } from "drizzle-orm/relations";
import { users, consultations, orders, programs, certificates, savedCandidates, courses, cohorts, enrollments, lessons, modules, lessonProgress, candidateProfiles, applications, activityLogs, successTokens, passwordResetTokens, liveSessions, courseReviews, savedCourses, refunds, courseEnrollments, jobs, jobApplications, notifications } from "./schema";

export const consultationsRelations = relations(consultations, ({one}) => ({
	user: one(users, {
		fields: [consultations.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	consultations: many(consultations),
	orders: many(orders),
	certificates: many(certificates),
	savedCandidates_employerId: many(savedCandidates, {
		relationName: "savedCandidates_employerId_users_id"
	}),
	savedCandidates_candidateId: many(savedCandidates, {
		relationName: "savedCandidates_candidateId_users_id"
	}),
	enrollments: many(enrollments),
	lessonProgresses: many(lessonProgress),
	candidateProfiles: many(candidateProfiles),
	applications: many(applications),
	activityLogs: many(activityLogs),
	successTokens: many(successTokens),
	passwordResetTokens: many(passwordResetTokens),
	courseReviews: many(courseReviews),
	savedCourses: many(savedCourses),
	refunds: many(refunds),
	courseEnrollments: many(courseEnrollments),
	jobApplications: many(jobApplications),
	notifications: many(notifications),
}));

export const ordersRelations = relations(orders, ({one, many}) => ({
	user: one(users, {
		fields: [orders.userId],
		references: [users.id]
	}),
	program: one(programs, {
		fields: [orders.programId],
		references: [programs.id]
	}),
	refunds: many(refunds),
}));

export const programsRelations = relations(programs, ({many}) => ({
	orders: many(orders),
	certificates: many(certificates),
	courses: many(courses),
	cohorts: many(cohorts),
	enrollments: many(enrollments),
}));

export const certificatesRelations = relations(certificates, ({one}) => ({
	user: one(users, {
		fields: [certificates.userId],
		references: [users.id]
	}),
	program: one(programs, {
		fields: [certificates.programId],
		references: [programs.id]
	}),
}));

export const savedCandidatesRelations = relations(savedCandidates, ({one}) => ({
	user_employerId: one(users, {
		fields: [savedCandidates.employerId],
		references: [users.id],
		relationName: "savedCandidates_employerId_users_id"
	}),
	user_candidateId: one(users, {
		fields: [savedCandidates.candidateId],
		references: [users.id],
		relationName: "savedCandidates_candidateId_users_id"
	}),
}));

export const coursesRelations = relations(courses, ({one, many}) => ({
	program: one(programs, {
		fields: [courses.programId],
		references: [programs.id]
	}),
	lessons: many(lessons),
	modules: many(modules),
	courseReviews: many(courseReviews),
	savedCourses: many(savedCourses),
	courseEnrollments: many(courseEnrollments),
}));

export const cohortsRelations = relations(cohorts, ({one, many}) => ({
	program: one(programs, {
		fields: [cohorts.programId],
		references: [programs.id]
	}),
	enrollments: many(enrollments),
	applications: many(applications),
	liveSessions: many(liveSessions),
}));

export const enrollmentsRelations = relations(enrollments, ({one, many}) => ({
	user: one(users, {
		fields: [enrollments.userId],
		references: [users.id]
	}),
	program: one(programs, {
		fields: [enrollments.programId],
		references: [programs.id]
	}),
	cohort: one(cohorts, {
		fields: [enrollments.cohortId],
		references: [cohorts.id]
	}),
	successTokens: many(successTokens),
}));

export const lessonsRelations = relations(lessons, ({one, many}) => ({
	course: one(courses, {
		fields: [lessons.courseId],
		references: [courses.id]
	}),
	module: one(modules, {
		fields: [lessons.moduleId],
		references: [modules.id]
	}),
	lessonProgresses: many(lessonProgress),
}));

export const modulesRelations = relations(modules, ({one, many}) => ({
	lessons: many(lessons),
	course: one(courses, {
		fields: [modules.courseId],
		references: [courses.id]
	}),
}));

export const lessonProgressRelations = relations(lessonProgress, ({one}) => ({
	user: one(users, {
		fields: [lessonProgress.userId],
		references: [users.id]
	}),
	lesson: one(lessons, {
		fields: [lessonProgress.lessonId],
		references: [lessons.id]
	}),
}));

export const candidateProfilesRelations = relations(candidateProfiles, ({one}) => ({
	user: one(users, {
		fields: [candidateProfiles.userId],
		references: [users.id]
	}),
}));

export const applicationsRelations = relations(applications, ({one}) => ({
	user: one(users, {
		fields: [applications.userId],
		references: [users.id]
	}),
	cohort: one(cohorts, {
		fields: [applications.cohortId],
		references: [cohorts.id]
	}),
}));

export const activityLogsRelations = relations(activityLogs, ({one}) => ({
	user: one(users, {
		fields: [activityLogs.userId],
		references: [users.id]
	}),
}));

export const successTokensRelations = relations(successTokens, ({one}) => ({
	user: one(users, {
		fields: [successTokens.userId],
		references: [users.id]
	}),
	enrollment: one(enrollments, {
		fields: [successTokens.enrollmentId],
		references: [enrollments.id]
	}),
}));

export const passwordResetTokensRelations = relations(passwordResetTokens, ({one}) => ({
	user: one(users, {
		fields: [passwordResetTokens.userId],
		references: [users.id]
	}),
}));

export const liveSessionsRelations = relations(liveSessions, ({one}) => ({
	cohort: one(cohorts, {
		fields: [liveSessions.cohortId],
		references: [cohorts.id]
	}),
}));

export const courseReviewsRelations = relations(courseReviews, ({one}) => ({
	course: one(courses, {
		fields: [courseReviews.courseId],
		references: [courses.id]
	}),
	user: one(users, {
		fields: [courseReviews.userId],
		references: [users.id]
	}),
}));

export const savedCoursesRelations = relations(savedCourses, ({one}) => ({
	user: one(users, {
		fields: [savedCourses.userId],
		references: [users.id]
	}),
	course: one(courses, {
		fields: [savedCourses.courseId],
		references: [courses.id]
	}),
}));

export const refundsRelations = relations(refunds, ({one}) => ({
	order: one(orders, {
		fields: [refunds.orderId],
		references: [orders.id]
	}),
	user: one(users, {
		fields: [refunds.userId],
		references: [users.id]
	}),
}));

export const courseEnrollmentsRelations = relations(courseEnrollments, ({one}) => ({
	user: one(users, {
		fields: [courseEnrollments.userId],
		references: [users.id]
	}),
	course: one(courses, {
		fields: [courseEnrollments.courseId],
		references: [courses.id]
	}),
}));

export const jobApplicationsRelations = relations(jobApplications, ({one}) => ({
	job: one(jobs, {
		fields: [jobApplications.jobId],
		references: [jobs.id]
	}),
	user: one(users, {
		fields: [jobApplications.userId],
		references: [users.id]
	}),
}));

export const jobsRelations = relations(jobs, ({many}) => ({
	jobApplications: many(jobApplications),
}));

export const notificationsRelations = relations(notifications, ({one}) => ({
	user: one(users, {
		fields: [notifications.userId],
		references: [users.id]
	}),
}));