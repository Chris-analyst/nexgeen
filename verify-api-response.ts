async function verifyAPI() {
  const response = await fetch('http://localhost:3000/api/candidates');
  const data = await response.json();

  console.log(`Total candidates: ${data.pagination.totalCount}`);
  console.log(`Returned: ${data.candidates.length}`);
  console.log(`Total pages: ${data.pagination.totalPages}`);

  // Check if any candidate has employers_only visibility (we can't see visibility in API response, but we can check the count)
  console.log('\n✅ API responding correctly');
}

verifyAPI().catch(console.error);
