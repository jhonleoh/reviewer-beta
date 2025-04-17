import crypto from 'crypto';

// This is the known SHA-256 hash of "admin1234"
const KNOWN_ADMIN_PASSWORD_HASH = "b8c2f5563d1c28f6774d27fe0b686375890c367dce57c13d9218cb7d17813c5a";

// Test hashing a password
const password = "admin1234"; // This should match the known hash
const calculatedHash = crypto.createHash('sha256').update(password).digest('hex');

console.log(`Password: "${password}"`);
console.log(`Calculated hash: ${calculatedHash}`);
console.log(`Known correct hash: ${KNOWN_ADMIN_PASSWORD_HASH}`);
console.log(`Hash match: ${calculatedHash === KNOWN_ADMIN_PASSWORD_HASH}`);

// If they don't match, let's test with different character encodings
if (calculatedHash !== KNOWN_ADMIN_PASSWORD_HASH) {
  console.log("\nTesting with different encodings:");

  // Test with UTF-8 explicit encoding
  const utf8Hash = crypto.createHash('sha256').update(password, 'utf8').digest('hex');
  console.log(`UTF-8 hash: ${utf8Hash}`);
  console.log(`UTF-8 match: ${utf8Hash === KNOWN_ADMIN_PASSWORD_HASH}`);

  // Test with ASCII encoding
  const asciiHash = crypto.createHash('sha256').update(password, 'ascii').digest('hex');
  console.log(`ASCII hash: ${asciiHash}`);
  console.log(`ASCII match: ${asciiHash === KNOWN_ADMIN_PASSWORD_HASH}`);

  // Test with binary encoding
  const binaryHash = crypto.createHash('sha256').update(password, 'binary').digest('hex');
  console.log(`Binary hash: ${binaryHash}`);
  console.log(`Binary match: ${binaryHash === KNOWN_ADMIN_PASSWORD_HASH}`);
}

// Generate a hash for a custom password for testing
const customPassword = "your-custom-password"; // Replace with the password you're trying to use
const customHash = crypto.createHash('sha256').update(customPassword).digest('hex');
console.log(`\nCustom password: "${customPassword}"`);
console.log(`Custom hash: ${customHash}`);

// Also show a browser-compatible way to generate hash
console.log("\nTo use in browser console:");
console.log(`
async function generateSHA256(input) {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

generateSHA256('${password}').then(hash => {
  console.log('SHA-256 Hash:', hash);
  console.log('Match with known hash:', hash === '${KNOWN_ADMIN_PASSWORD_HASH}');
});
`);
