/**
 * Test CSV parser directly
 */

const csvContent = `title,description,type,selfPacedPrice,instructorLedPrice,isPublished,isFeatured,whatsIncluded,thumbnailUrl
Full Stack Web Development,"Learn modern web development with React, Node.js, and PostgreSQL",self_paced,299.99,499.99,true,true,"Video lessons,Coding exercises,Certificate",
Data Science with Python,"Master data analysis, visualization, and machine learning with Python",self_paced,349.99,599.99,true,false,"Video lessons,Projects,Datasets",
UX/UI Design Fundamentals,"Learn user experience and interface design principles",both,199.99,399.99,false,false,"Design templates,Case studies,Portfolio reviews",
DevOps Engineering,"Learn CI/CD, Docker, Kubernetes, and cloud infrastructure",instructor_led,0,799.99,true,true,"Live sessions,Labs,Certification prep"`;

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

const lines = csvContent.split('\n');
console.log('Parsing header...');
const header = parseCSVLine(lines[0]);
console.log('Header:', header);
console.log('Header length:', header.length);

console.log('\nParsing data rows...');
for (let i = 1; i < lines.length; i++) {
  const values = parseCSVLine(lines[i]);
  console.log(`Row ${i}:`, values);
  console.log(`Row ${i} length:`, values.length);
  console.log(`Match: ${values.length === header.length ? 'YES' : 'NO'}`);
}
