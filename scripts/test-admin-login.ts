// Test script to check admin login
async function testAdminLogin() {
  try {
    const response = await fetch('http://localhost:3000/api/auth/sign-in', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@nexgeen.com',
        password: 'admin123',
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Admin login successful');
      console.log('Token:', data.token ? 'Present' : 'Missing');
      console.log('User:', JSON.stringify(data.user, null, 2));
      return data;
    } else {
      const error = await response.json();
      console.log('❌ Admin login failed');
      console.log('Error:', error);
      return null;
    }
  } catch (error) {
    console.error('❌ Request failed:', error);
    return null;
  }
}

testAdminLogin();
