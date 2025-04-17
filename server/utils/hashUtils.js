// Simple hash function (same as in testHash.js)
// This hash function is used for both client and server
export function simpleHash(text) {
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

// Function to verify a password against its hash
export function verifyPassword(plainPassword, expectedHash) {
  const calculatedHash = simpleHash(plainPassword);
  return calculatedHash === expectedHash;
}
