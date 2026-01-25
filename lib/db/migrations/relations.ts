import { relations } from "drizzle-orm/relations";
import { users, consultations, orders, programs, certificates, savedCandidates, courses, lessons, cohorts, enrollments, lessonProgress, candidateProfiles, applications, activityLogs } from "./schema";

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
}));

export const ordersRelations = relations(orders, ({one}) => ({
	user: one(users, {
		fields: [orders.userId],
		references: [users.id]
	}),
	program: one(programs, {
		fields: [orders.programId],
		references: [programs.id]
	}),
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
}));

export const lessonsRelations = relations(lessons, ({one, many}) => ({
	course: one(courses, {
		fields: [lessons.courseId],
		references: [courses.id]
	}),
	lessonProgresses: many(lessonProgress),
}));

export const cohortsRelations = relations(cohorts, ({one, many}) => ({
	program: one(programs, {
		fields: [cohorts.programId],
		references: [programs.id]
	}),
	enrollments: many(enrollments),
	applications: many(applications),
}));

export const enrollmentsRelations = relations(enrollments, ({one}) => ({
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