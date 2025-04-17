import fetch from 'node-fetch';

// Set this to your server address
const SERVER_URL = 'http://localhost:3000/api';

// Function to test admin login
async function testAdminLogin(password) {
  try {
    console.log(`Testing admin login with password: "${password}"`);

    const response = await fetch(`${SERVER_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password })
    });

    const data = await response.json();

    console.log('Response status:', response.status);
    console.log('Response data:', data);

    return data;
  } catch (error) {
    console.error('Error testing admin login:', error);
    return null;
  }
}

// Run the test with the known correct password
async function runTests() {
  console.log('=== Testing with known password ===');
  await testAdminLogin('admin1234');

  console.log('\n=== Testing with incorrect password ===');
  await testAdminLogin('wrong-password');

  // If you have a custom password to test, uncomment this:
  // console.log('\n=== Testing with custom password ===');
  // await testAdminLogin('your-custom-password');
}

runTests();
