import { simpleHash } from './utils/hashUtils.js';

// Test the password hash
const password = "admin1234";
const hash = simpleHash(password);
console.log(`Password: ${password}`);
console.log(`Hash: ${hash}`);

// Test another default password for reference
const anotherPassword = "chemistry123";
const anotherHash = simpleHash(anotherPassword);
console.log(`\nAnother Password: ${anotherPassword}`);
console.log(`Hash: ${anotherHash}`);
