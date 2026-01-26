import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { programs } from '@/lib/db/schema';
import { verifyToken } from '@/lib/auth/session';
import { scanFileForViruses } from '@/lib/utils/virus-scan';

/**
 * CSV Import API for Programs
 * POST /api/admin/programs/import
 *
 * Expected CSV columns (case-insensitive):
 * - title (required)
 * - description (required)
 * - type (required: self_paced, instructor_led, both)
 * - selfPacedPrice (optional, defaults to 0)
 * - instructorLedPrice (optional, defaults to 0)
 * - isPublished (optional: true/false, defaults to false)
 * - isFeatured (optional: true/false, defaults to false)
 * - whatsIncluded (optional: comma-separated list)
 * - thumbnailUrl (optional)
 *
 * Returns preview of programs that would be created
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication - must be admin
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(sessionCookie.value);
    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Verify CSV file type
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv' && file.type !== 'application/vnd.ms-excel') {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a CSV file.' },
        { status: 400 }
      );
    }

    // Convert file to buffer for virus scanning
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Perform virus scan (optional - will pass if scanner not available)
    const scanResult = await scanFileForViruses(buffer, file.name);

    // Check if file is infected
    if (!scanResult.isClean) {
      console.error(`🚨 MALICIOUS CSV FILE BLOCKED: ${file.name}`);
      console.error(`   Threat: ${scanResult.threatFound}`);
      console.error(`   Engine: ${scanResult.engine}`);

      return NextResponse.json(
        {
          error: `File contains a virus: ${scanResult.threatFound}. Upload blocked for security reasons.`,
          threatFound: scanResult.threatFound,
          engine: scanResult.engine
        },
        { status: 400 }
      );
    }

    // Log scan result
    if (scanResult.engine !== 'disabled') {
      console.log(`✅ Virus scan passed for ${file.name} (${scanResult.scanTime}ms, engine: ${scanResult.engine})`);
    }

    // Read file content from buffer
    const text = buffer.toString('utf-8');

    // Parse CSV
    const { data, errors } = parseCSV(text);

    if (errors.length > 0) {
      return NextResponse.json(
        {
          error: 'CSV parsing errors',
          details: errors
        },
        { status: 400 }
      );
    }

    if (data.length === 0) {
      return NextResponse.json(
        { error: 'No valid programs found in CSV' },
        { status: 400 }
      );
    }

    // Validate and transform data
    const validatedPrograms: ProgramToCreate[] = [];
    const validationErrors: ValidationError[] = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2; // +2 because header is row 1, data starts at row 2

      try {
        const validated = validateProgramRow(row, rowNumber);
        validatedPrograms.push(validated);
      } catch (error) {
        validationErrors.push({
          row: rowNumber,
          field: error instanceof Error && 'field' in error ? (error as any).field : 'unknown',
          message: error instanceof Error ? error.message : 'Unknown validation error'
        });
      }
    }

    // Return preview with validation results
    return NextResponse.json({
      preview: validatedPrograms,
      errors: validationErrors,
      totalRows: data.length,
      validCount: validatedPrograms.length,
      errorCount: validationErrors.length
    });

  } catch (error) {
    console.error('Failed to process CSV import:', error);
    return NextResponse.json(
      { error: 'Failed to process CSV file' },
      { status: 500 }
    );
  }
}

/**
 * Confirm and execute the import
 * POST /api/admin/programs/import/confirm
 */
export async function PUT(request: NextRequest) {
  try {
    // Verify authentication - must be admin
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = await verifyToken(sessionCookie.value);
    if (!payload || !payload.user || payload.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { programs: programsToCreate } = body;

    if (!Array.isArray(programsToCreate) || programsToCreate.length === 0) {
      return NextResponse.json(
        { error: 'No programs provided for import' },
        { status: 400 }
      );
    }

    // Create programs in database
    const createdPrograms = [];

    for (const programData of programsToCreate) {
      try {
        const [created] = await db
          .insert(programs)
          .values({
            title: programData.title,
            description: programData.description,
            thumbnailUrl: programData.thumbnailUrl || null,
            selfPacedPrice: programData.selfPacedPrice,
            instructorLedPrice: programData.instructorLedPrice,
            type: programData.type,
            isPublished: programData.isPublished,
            isFeatured: programData.isFeatured,
            whatsIncluded: programData.whatsIncluded,
          })
          .returning();

        createdPrograms.push(created);
      } catch (error) {
        console.error('Failed to create program:', programData.title, error);
        // Continue with next program even if one fails
      }
    }

    return NextResponse.json({
      success: true,
      created: createdPrograms.length,
      programs: createdPrograms
    });

  } catch (error) {
    console.error('Failed to confirm import:', error);
    return NextResponse.json(
      { error: 'Failed to create programs' },
      { status: 500 }
    );
  }
}

// Types
interface CSVRow {
  [key: string]: string;
}

interface ProgramToCreate {
  title: string;
  description: string;
  type: 'self_paced' | 'instructor_led' | 'both';
  selfPacedPrice: string;
  instructorLedPrice: string;
  isPublished: boolean;
  isFeatured: boolean;
  whatsIncluded: string[] | null;
  thumbnailUrl?: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

/**
 * Parse CSV text into array of objects
 * Handles quoted fields with commas and escaped quotes
 */
function parseCSV(text: string): { data: CSVRow[]; errors: string[] } {
  const errors: string[] = [];

  // Split by lines, but preserving quoted fields
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote inside quotes
        currentLine += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote mode
        inQuotes = !inQuotes;
        currentLine += '"';
      }
    } else if (char === '\n' && !inQuotes) {
      // End of line
      lines.push(currentLine);
      currentLine = '';
    } else if (char === '\r' && !inQuotes) {
      // Handle Windows line endings
      if (nextChar === '\n') {
        i++; // Skip \n
      }
      lines.push(currentLine);
      currentLine = '';
    } else {
      currentLine += char;
    }
  }

  // Add last line
  if (currentLine.trim()) {
    lines.push(currentLine);
  }

  // Filter empty lines
  const nonEmptyLines = lines.filter(line => line.trim());

  if (nonEmptyLines.length < 2) {
    return { data: [], errors: ['CSV must have at least a header row and one data row'] };
  }

  // Parse header
  const header = parseCSVLine(nonEmptyLines[0]);

  // Parse data rows
  const data: CSVRow[] = [];
  for (let i = 1; i < nonEmptyLines.length; i++) {
    const values = parseCSVLine(nonEmptyLines[i]);

    if (values.length !== header.length) {
      errors.push(`Row ${i + 1}: Expected ${header.length} columns, got ${values.length}`);
      continue;
    }

    const row: CSVRow = {};
    header.forEach((col, index) => {
      const normalizedCol = col.toLowerCase().trim().replace(/\s+/g, '');
      row[normalizedCol] = values[index]?.trim() || '';
    });

    // Skip empty rows
    if (Object.values(row).some(v => v !== '')) {
      data.push(row);
    }
  }

  return { data, errors };
}

/**
 * Parse a single CSV line handling quoted values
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
        // Escaped quote
        current += '"';
        i++;
      } else {
        // Toggle quote mode
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // Field separator
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  // Add last field
  result.push(current);

  return result;
}

/**
 * Validate a program row
 */
function validateProgramRow(row: CSVRow, rowNumber: number): ProgramToCreate {
  // Extract and validate required fields
  const title = row['title']?.trim();
  const description = row['description']?.trim();
  const typeValue = row['type']?.trim().toLowerCase().replace(/-/g, '_');

  // Check required fields
  if (!title) {
    const error = new Error('Title is required') as Error & { field: string };
    error.field = 'title';
    throw error;
  }

  if (!description) {
    const error = new Error('Description is required') as Error & { field: string };
    error.field = 'description';
    throw error;
  }

  if (!typeValue) {
    const error = new Error('Type is required') as Error & { field: string };
    error.field = 'type';
    throw error;
  }

  // Validate type enum
  const validTypes = ['self_paced', 'instructor_led', 'both'];
  if (!validTypes.includes(typeValue)) {
    const error = new Error(`Type must be one of: ${validTypes.join(', ')}`) as Error & { field: string };
    error.field = 'type';
    throw error;
  }

  // Parse and validate prices
  const selfPacedPriceValue = row['selfpacedprice'] || '0';
  const instructorLedPriceValue = row['instructorledprice'] || '0';

  const selfPacedPrice = parseFloat(selfPacedPriceValue);
  const instructorLedPrice = parseFloat(instructorLedPriceValue);

  if (isNaN(selfPacedPrice) || selfPacedPrice < 0 || selfPacedPrice > 999999.99) {
    const error = new Error('Self-paced price must be between 0 and 999999.99') as Error & { field: string };
    error.field = 'selfPacedPrice';
    throw error;
  }

  if (isNaN(instructorLedPrice) || instructorLedPrice < 0 || instructorLedPrice > 999999.99) {
    const error = new Error('Instructor-led price must be between 0 and 999999.99') as Error & { field: string };
    error.field = 'instructorLedPrice';
    throw error;
  }

  // Parse boolean fields
  const isPublishedValue = (row['ispublished'] || 'false').toLowerCase();
  const isFeaturedValue = (row['isfeatured'] || 'false').toLowerCase();

  const isPublished = isPublishedValue === 'true' || isPublishedValue === '1' || isPublishedValue === 'yes';
  const isFeatured = isFeaturedValue === 'true' || isFeaturedValue === '1' || isFeaturedValue === 'yes';

  // Parse whatsIncluded (comma-separated list)
  const whatsIncludedValue = row['whatsincluded'] || '';
  const whatsIncluded = whatsIncludedValue
    ? whatsIncludedValue.split(',').map(s => s.trim()).filter(s => s)
    : null;

  // Parse thumbnail URL
  const thumbnailUrl = row['thumbnailurl']?.trim() || undefined;

  return {
    title,
    description,
    type: typeValue as 'self_paced' | 'instructor_led' | 'both',
    selfPacedPrice: selfPacedPrice.toFixed(2),
    instructorLedPrice: instructorLedPrice.toFixed(2),
    isPublished,
    isFeatured,
    whatsIncluded,
    thumbnailUrl
  };
}
