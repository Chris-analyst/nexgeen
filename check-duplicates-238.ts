const http = require('http');

async function checkDuplicates() {
  const page1 = await fetch('http://localhost:3000/api/candidates?page=1&limit=9');
  const data1 = await page1.json();
  const page2 = await fetch('http://localhost:3000/api/candidates?page=2&limit=9');
  const data2 = await page2.json();

  const ids1 = data1.candidates.map(c => c.id);
  const ids2 = data2.candidates.map(c => c.id);
  const allIds = [...ids1, ...ids2];
  const uniqueIds = new Set(allIds);

  console.log('Page 1 candidates:', data1.candidates.length);
  console.log('Page 2 candidates:', data2.candidates.length);
  console.log('Total candidates:', allIds.length);
  console.log('Unique candidates:', uniqueIds.size);
  console.log('Duplicates found:', allIds.length !== uniqueIds.size ? 'YES - ERROR!' : 'NO - OK!');

  if (allIds.length !== uniqueIds.size) {
    const duplicates = allIds.filter(id =>
      allIds.indexOf(id) !== allIds.lastIndexOf(id)
    );
    console.log('Duplicate IDs:', [...new Set(duplicates)]);
  }

  // Also check that the deleted candidates are not present
  const deletedIds = [
    '3105531c-29dd-49e0-91dd-d1a86b646f6b',
    '4867e118-4d21-4b6e-a98d-b1e8abd11ecd',
    '8aadd05e-64b0-4153-a183-8cf90c29a5fc'
  ];

  const foundDeleted = deletedIds.filter(id => allIds.includes(id));
  if (foundDeleted.length > 0) {
    console.log('ERROR: Deleted candidates still present:', foundDeleted);
  } else {
    console.log('Verified: Deleted candidates are not present');
  }
}

checkDuplicates();
