import crypto from 'crypto';
import { simpleHash } from './utils/hashUtils.js';

// Test passwords
const passwords = [
  "admin1234",
  "password123",
  "chemistry123",
  "adminadmin"
];

console.log("Hash Comparison Test\n====================");
console.log("Comparing crypto SHA-256 vs. custom simpleHash implementation\n");

for (const password of passwords) {
  // Calculate crypto SHA-256 hash
  const sha256Hash = crypto.createHash('sha256').update(password).digest('hex');

  // Calculate simple hash
  const customHash = simpleHash(password);

  console.log(`Password: "${password}"`);
  console.log(`SHA-256 hash:   ${sha256Hash}`);
  console.log(`Custom hash:    ${customHash}`);
  console.log('-'.repeat(60));
}

// Check the admin password specifically
const adminPassword = "admin1234";
const adminSha256 = crypto.createHash('sha256').update(adminPassword).digest('hex');
const adminCustomHash = simpleHash(adminPassword);

console.log("\nAdmin Password Check\n====================");
console.log(`Password: "${adminPassword}"`);
console.log(`SHA-256 hash:   ${adminSha256}`);
console.log(`Custom hash:    ${adminCustomHash}`);
console.log(`\nOld expected hash: ac9689e2272427085e35b9d3e3e8bed88cb3434828b43b86fc0596cad4c6e270`);
console.log(`Match with SHA-256: ${adminSha256 === "ac9689e2272427085e35b9d3e3e8bed88cb3434828b43b86fc0596cad4c6e270"}`);
console.log(`\nNew expected hash: 013ccc11013ccc11013ccc11013ccc11`);
console.log(`Match with Custom: ${adminCustomHash === "013ccc11013ccc11013ccc11013ccc11"}`);
