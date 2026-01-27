'use server';

import { db } from '@/lib/db/drizzle';
import { jobs } from '@/lib/db/schema';
import { employmentTypeEnum, jobStatusEnum } from '@/lib/db/schema';
import { isAdmin } from '@/lib/auth/session';

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface ParsedJob {
  title: string;
  company: string;
  location: string;
  employmentType: string;
  description: string;
  requirements: string;
  salaryMin?: string;
  salaryMax?: string;
  applicationUrl?: string;
  applicationEmail?: string;
}

interface UploadResult {
  success: boolean;
  message: string;
  successCount: number;
  errorCount: number;
  errors: ValidationError[];
  insertedJobs?: number;
}

// Valid employment types from enum
const validEmploymentTypes = ['full_time', 'contract', 'freelance', 'open_to_all'];

/**
 * Parse CSV string into array of objects
 * Handles quoted values with commas and escaped quotes
 */
function parseCSV(text: string): Array<Record<string, string>> {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  // Split lines while respecting quoted fields
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote within quotes
        currentLine += '""';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        currentLine += '"';
      }
    } else if (char === ',' && !inQuotes) {
      // Comma separator outside quotes
      currentLine += char;
    } else if (char === '\n' && !inQuotes) {
      // Line break outside quotes
      lines.push(currentLine);
      currentLine = '';
    } else if (char === '\r' && nextChar === '\n' && !inQuotes) {
      // Windows line break
      lines.push(currentLine);
      currentLine = '';
      i++; // Skip \n
    } else {
      currentLine += char;
    }
  }

  // Add last line
  if (currentLine.trim()) {
    lines.push(currentLine);
  }

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCSVLine(lines[0]);
  const result: Array<Record<string, string>> = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const obj: Record<string, string> = {};

    for (let j = 0; j < headers.length; j++) {
      const header = headers[j].trim().toLowerCase();
      const value = j < values.length ? values[j].trim() : '';

      // Remove quotes from value if present
      obj[header] = value.replace(/^"|"$/g, '').replace(/""/g, '"');
    }

    result.push(obj);
  }

  return result;
}

/**
 * Parse a single CSV line, respecting quoted values
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

/**
 * Validate a single job record
 */
function validateJob(job: Record<string, string>, rowNumber: number): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  // Helper function to get field value, handling both naming conventions
  const getFieldValue = (fieldName: string): string => {
    return job[fieldName] || job[fieldName.toLowerCase()] || '';
  };

  const title = getFieldValue('title');
  const company = getFieldValue('company');
  const location = getFieldValue('location');
  const employmentType = getFieldValue('employment_type') || getFieldValue('employmentType');
  const description = getFieldValue('description');
  const requirements = getFieldValue('requirements');
  const salaryMin = getFieldValue('salary_min') || getFieldValue('salaryMin');
  const salaryMax = getFieldValue('salary_max') || getFieldValue('salaryMax');
  const applicationUrl = getFieldValue('application_url') || getFieldValue('applicationUrl');
  const applicationEmail = getFieldValue('application_email') || getFieldValue('applicationEmail');

  // Required fields
  if (!title || title.trim() === '') {
    errors.push({ row: rowNumber, field: 'title', message: 'Title is required' });
  }

  if (!company || company.trim() === '') {
    errors.push({ row: rowNumber, field: 'company', message: 'Company is required' });
  }

  if (!location || location.trim() === '') {
    errors.push({ row: rowNumber, field: 'location', message: 'Location is required' });
  }

  if (!employmentType || employmentType.trim() === '') {
    errors.push({ row: rowNumber, field: 'employment_type', message: 'Employment type is required' });
  } else if (!validEmploymentTypes.includes(employmentType.toLowerCase())) {
    errors.push({
      row: rowNumber,
      field: 'employment_type',
      message: `Must be one of: ${validEmploymentTypes.join(', ')}`
    });
  }

  if (!description || description.trim() === '') {
    errors.push({ row: rowNumber, field: 'description', message: 'Description is required' });
  }

  if (!requirements || requirements.trim() === '') {
    errors.push({ row: rowNumber, field: 'requirements', message: 'Requirements are required' });
  }

  // Optional field validation
  if (salaryMin && salaryMin.trim() !== '') {
    const minSalary = parseFloat(salaryMin);
    if (isNaN(minSalary) || minSalary < 0) {
      errors.push({ row: rowNumber, field: 'salary_min', message: 'Must be a valid positive number' });
    }
  }

  if (salaryMax && salaryMax.trim() !== '') {
    const maxSalary = parseFloat(salaryMax);
    if (isNaN(maxSalary) || maxSalary < 0) {
      errors.push({ row: rowNumber, field: 'salary_max', message: 'Must be a valid positive number' });
    }
  }

  // Validate salary range logic
  if (salaryMin && salaryMax && salaryMin.trim() !== '' && salaryMax.trim() !== '') {
    const minSalary = parseFloat(salaryMin);
    const maxSalary = parseFloat(salaryMax);
    if (!isNaN(minSalary) && !isNaN(maxSalary) && minSalary > maxSalary) {
      errors.push({
        row: rowNumber,
        field: 'salary_max',
        message: 'Maximum salary must be greater than or equal to minimum salary'
      });
    }
  }

  if (applicationUrl && applicationUrl.trim() !== '') {
    try {
      new URL(applicationUrl);
    } catch {
      errors.push({ row: rowNumber, field: 'application_url', message: 'Must be a valid URL' });
    }
  }

  if (applicationEmail && applicationEmail.trim() !== '') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(applicationEmail)) {
      errors.push({ row: rowNumber, field: 'application_email', message: 'Must be a valid email address' });
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Parse and validate CSV data, then insert jobs into database
 */
export async function uploadJobsCSV(csvText: string): Promise<UploadResult> {
  // Verify admin authentication
  const isAdminUser = await isAdmin();
  if (!isAdminUser) {
    return {
      success: false,
      message: 'Unauthorized: Admin access required',
      successCount: 0,
      errorCount: 0,
      errors: []
    };
  }

  try {
    // Parse CSV
    const rows = parseCSV(csvText);

    if (rows.length === 0) {
      return {
        success: false,
        message: 'CSV file is empty or has invalid format',
        successCount: 0,
        errorCount: 0,
        errors: []
      };
    }

    const allErrors: ValidationError[] = [];
    const validJobs: Array<Record<string, any>> = [];
    let successCount = 0;
    let errorCount = 0;

    // Validate each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 2; // +2 because: header is row 1, and data starts at row 2

      const validation = validateJob(row as ParsedJob, rowNumber);

      if (validation.valid) {
        successCount++;
        validJobs.push({
          title: row.title || row.Title || '',
          company: row.company || row.Company || '',
          location: row.location || row.Location || '',
          employmentType: (row.employmenttype || row.employment_type || row.EmploymentType || 'full_time').toLowerCase(),
          description: row.description || row.Description || '',
          requirements: row.requirements || row.Requirements || '',
          salaryMin: row.salarymin || row.salary_min ? String(row.salarymin || row.salary_min) : null,
          salaryMax: row.salarymax || row.salary_max ? String(row.salarymax || row.salary_max) : null,
          applicationUrl: row.applicationurl || row.application_url || null,
          applicationEmail: row.applicationemail || row.application_email || null,
          status: 'active'
        });
      } else {
        errorCount++;
        allErrors.push(...validation.errors);
      }
    }

    // If there are validation errors, return them without inserting
    if (allErrors.length > 0) {
      return {
        success: false,
        message: `Validation failed: ${errorCount} rows have errors`,
        successCount,
        errorCount,
        errors: allErrors
      };
    }

    // Insert valid jobs into database
    if (validJobs.length > 0) {
      const jobsToInsert = validJobs.map(job => ({
        title: job.title,
        company: job.company,
        location: job.location,
        employmentType: job.employmentType,
        description: job.description,
        requirements: job.requirements,
        salaryMin: job.salaryMin ? parseFloat(job.salaryMin) : null,
        salaryMax: job.salaryMax ? parseFloat(job.salaryMax) : null,
        applicationUrl: job.applicationUrl || null,
        applicationEmail: job.applicationEmail || null,
        status: 'active'
      }));

      await db.insert(jobs).values(jobsToInsert);
    }

    return {
      success: true,
      message: `Successfully uploaded ${successCount} job listings`,
      successCount,
      errorCount: 0,
      errors: [],
      insertedJobs: successCount
    };

  } catch (error) {
    console.error('Error uploading jobs CSV:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to process CSV file',
      successCount: 0,
      errorCount: 0,
      errors: []
    };
  }
}
