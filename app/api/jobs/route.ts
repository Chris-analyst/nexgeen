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

    // Build the where conditions
    const conditions: string[] = [`${jobs.status} = 'active'`];

    // Apply search filter (title, company, description)
    if (search && search.trim() !== '') {
      const searchPattern = `%${search.trim()}%`;
      conditions.push(`(
        ${jobs.title} ILIKE ${searchPattern} OR
        ${jobs.company} ILIKE ${searchPattern} OR
        ${jobs.description} ILIKE ${searchPattern}
      )`);
    }

    // Apply location filter
    if (location && location.trim() !== '') {
      const locationPattern = `%${location.trim()}%`;
      conditions.push(`${jobs.location} ILIKE ${locationPattern}`);
    }

    // Apply employment type filter
    if (employmentType && employmentType.trim() !== '') {
      conditions.push(`${jobs.employmentType} = ${employmentType}`);
    }

    // Build final query with all conditions
    const allJobs = await db
      .select()
      .from(jobs)
      .where(sql.raw(conditions.join(' AND ')))
      .orderBy(jobs.createdAt);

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
