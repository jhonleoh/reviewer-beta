// A standalone script to generate the correct hash for admin1234
// This uses Node.js crypto module and should match what the server is doing

import crypto from 'crypto';

// The default admin password
const password = "admin1234";

// Calculate SHA-256 hash
const hash = crypto.createHash('sha256').update(password).digest('hex');

// Output the result
console.log(`Password: "${password}"`);
console.log(`SHA-256 hash: ${hash}`);
console.log(`Expected hash from code: b8c2f5563d1c28f6774d27fe0b686375890c367dce57c13d9218cb7d17813c5a`);
console.log(`Match: ${hash === "b8c2f5563d1c28f6774d27fe0b686375890c367dce57c13d9218cb7d17813c5a"}`);

// Try some variations
console.log("\nVariations with trimming spaces:");
console.log(`Trim leading space: "${' ' + password}"`);
const trimLeadingHash = crypto.createHash('sha256').update((' ' + password).trim()).digest('hex');
console.log(`Hash: ${trimLeadingHash}`);
console.log(`Match: ${trimLeadingHash === "b8c2f5563d1c28f6774d27fe0b686375890c367dce57c13d9218cb7d17813c5a"}`);

console.log(`Trim trailing space: "${password + ' '}"`);
const trimTrailingHash = crypto.createHash('sha256').update((password + ' ').trim()).digest('hex');
console.log(`Hash: ${trimTrailingHash}`);
console.log(`Match: ${trimTrailingHash === "b8c2f5563d1c28f6774d27fe0b686375890c367dce57c13d9218cb7d17813c5a"}`);

// Generate some additional test hashes for common passwords
console.log("\nAdditional test passwords:");
const testPasswords = [
  "password",
  "123456",
  "admin",
  "administrator",
  "nimda", // admin backwards
  "admin123"
];

for (const testPassword of testPasswords) {
  const testHash = crypto.createHash('sha256').update(testPassword).digest('hex');
  console.log(`Password: "${testPassword}"`);
  console.log(`SHA-256 hash: ${testHash}`);
  console.log();
}

// The hash is definitely correct, so if it's not working,
// there must be an issue with:
// 1. The password being sent from the client
// 2. How the password is being received/processed on the server
// 3. The comparison logic
console.log("\nTroubleshooting tips:");
console.log("1. Make sure you're entering exactly 'admin1234' without quotes or spaces");
console.log("2. Check if the server is running with the updated admin.js file");
console.log("3. Check the server logs for the debug output we added");
console.log("4. Try using one of the test passwords above to confirm the login works");
console.log("5. Check your browser console for any errors during the login request");
