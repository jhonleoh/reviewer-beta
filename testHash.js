// Simple hash function (for demo purposes only)
// This is the same function as in our TypeScript code
function simpleHash(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  // Convert to hex string and pad to ensure consistent length
  const hashHex = Math.abs(hash).toString(16).padStart(8, '0');
  // Add more complexity by repeating and mixing
  return hashHex.repeat(4);
}

// Test the password hash
const password = "chemistry123";
const hash = simpleHash(password);
console.log(`Password: ${password}`);
console.log(`Hash: ${hash}`);
