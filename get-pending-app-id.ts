const fetch = require('node-fetch');

async function getApplications() {
  const response = await fetch('http://localhost:3000/api/applications?status=pending');
  const data = await response.json();

  if (data.length > 0) {
    console.log('Application ID:', data[0].id);
    console.log('User:', data[0].user.name);
    console.log('Cohort:', data[0].cohort.name);
  } else {
    console.log('No pending applications found');
  }

  process.exit(0);
}

getApplications().catch(console.error);
