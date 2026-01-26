/**
 * Certificate generation utilities
 *
 * This file handles certificate creation when students complete programs.
 * The key requirement for Feature #231 is that certificate.issuedAt
 * should reflect the enrollment.completedAt date, not the current timestamp.
 */

import { db } from '@/lib/db/drizzle';
import { certificates, enrollments, programs, type NewCertificate } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

/**
 * Generate a certificate for a completed enrollment.
 *
 * IMPORTANT: The certificate issuedAt field MUST be set to the enrollment's
 * completedAt timestamp, NOT the current time. This ensures the certificate
 * reflects when the student actually completed the program.
 *
 * @param enrollmentId - The enrollment that has been completed
 * @returns The created certificate record
 */
export async function generateCertificate(enrollmentId: string) {
  // 1. Get the enrollment with completedAt timestamp
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);

  if (!enrollment) {
    throw new Error('Enrollment not found');
  }

  if (enrollment.status !== 'completed') {
    throw new Error('Cannot generate certificate for incomplete enrollment');
  }

  if (!enrollment.completedAt) {
    throw new Error('Enrollment must have completedAt timestamp');
  }

  // 2. Check if certificate already exists
  const [existingCertificate] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, enrollment.userId),
        eq(certificates.programId, enrollment.programId)
      )
    )
    .limit(1);

  if (existingCertificate) {
    // Certificate already exists - return it (idempotent operation)
    return existingCertificate;
  }

  // 3. Create certificate with issuedAt = enrollment.completedAt
  // THIS IS THE FIX FOR FEATURE #231
  const certificateUrl = `/certificates/${enrollment.userId}/${enrollment.programId}.pdf`;

  const newCertificate: NewCertificate = {
    userId: enrollment.userId,
    programId: enrollment.programId,
    certificateUrl: certificateUrl,
    issuedAt: enrollment.completedAt, // ✅ Use completion date, not new Date()
  };

  const [certificate] = await db
    .insert(certificates)
    .values(newCertificate)
    .returning();

  return certificate;
}

/**
 * Check if an enrollment is eligible for a certificate and generate it if needed.
 * This function should be called whenever lesson progress is updated.
 *
 * @param enrollmentId - The enrollment to check
 * @returns Certificate if generated or already exists, null if not eligible
 */
export async function checkAndGenerateCertificate(enrollmentId: string) {
  // Get enrollment
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.id, enrollmentId))
    .limit(1);

  if (!enrollment) {
    return null;
  }

  // Only generate certificate for completed enrollments
  if (enrollment.status !== 'completed' || !enrollment.completedAt) {
    return null;
  }

  // Check if certificate already exists
  const [existingCertificate] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, enrollment.userId),
        eq(certificates.programId, enrollment.programId)
      )
    )
    .limit(1);

  if (existingCertificate) {
    return existingCertificate;
  }

  // Generate new certificate
  return generateCertificate(enrollmentId);
}

/**
 * Get certificate for a user and program
 */
export async function getCertificate(userId: string, programId: string) {
  const [certificate] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, userId),
        eq(certificates.programId, programId)
      )
    )
    .limit(1);

  return certificate || null;
}

/**
 * Get all certificates for a user with program details
 */
export async function getUserCertificates(userId: string) {
  const userCertificates = await db
    .select({
      id: certificates.id,
      userId: certificates.userId,
      programId: certificates.programId,
      certificateUrl: certificates.certificateUrl,
      issuedAt: certificates.issuedAt,
      program: {
        id: programs.id,
        title: programs.title,
        description: programs.description,
        thumbnailUrl: programs.thumbnailUrl,
      },
    })
    .from(certificates)
    .innerJoin(programs, eq(certificates.programId, programs.id))
    .where(eq(certificates.userId, userId));

  return userCertificates;
}
