import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { jobs } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';

/**
 * GET /api/jobs
 *
 * Fetch all active jobs with optional filtering
 *
 * Query params:
 * - search: Search in title, company, description
 * - location: Filter by location
 * - employmentType: Filter by employment type (full_time, contract, freelance, open_to_all)
 * - limit: Limit number of results (default: all)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const location = searchParams.get('location') || '';
    const employmentType = searchParams.get('employmentType') || '';

    // Build query with filters
    let query = db.select().from(jobs).where(sql`${jobs.status} = 'active'`);

    // Apply search filter (title, company, description)
    if (search && search.trim() !== '') {
      const searchPattern = `%${search.trim()}%`;
      query = query.where(
        sql`${jobs.status} = 'active' AND (
          ${jobs.title} ILIKE ${searchPattern} OR
          ${jobs.company} ILIKE ${searchPattern} OR
          ${jobs.description} ILIKE ${searchPattern}
        )`
      );
    }

    // Apply location filter
    if (location && location.trim() !== '') {
      const locationPattern = `%${location.trim()}%`;
      query = query.where(
        sql`${jobs.location} ILIKE ${locationPattern}`
      );
    }

    // Apply employment type filter
    if (employmentType && employmentType.trim() !== '') {
      query = query.where(
        sql`${jobs.employmentType} = ${employmentType}`
      );
    }

    // Order by most recent first
    query = query.orderBy(jobs.createdAt);

    // Execute query
    const allJobs = await query;

    // Return statistics along with jobs
    const activeJobsCount = allJobs.length;
    const uniqueLocations = new Set(allJobs.map(job => job.location));
    const uniqueCompanies = new Set(allJobs.map(job => job.company));

    return NextResponse.json({
      jobs: allJobs,
      stats: {
        activeJobs: activeJobsCount,
        locations: uniqueLocations.size,
        companies: uniqueCompanies.size,
      },
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}
