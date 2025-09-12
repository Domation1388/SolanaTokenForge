// Basic Solana address validation utility
const MIN_SOLANA_ADDRESS_LENGTH = 32; // Minimum for special addresses
const MAX_SOLANA_ADDRESS_LENGTH = 44; // Maximum for standard addresses
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export function isValidSolanaAddress(address: string): boolean {
  if (typeof address !== 'string') {
    return false;
  }
  
  // Check length - allow 43-44 characters for standard addresses
  if (address.length < 43 || address.length > MAX_SOLANA_ADDRESS_LENGTH) {
    return false;
  }
  
  // Check if all characters are valid base58
  for (let i = 0; i < address.length; i++) {
    if (!BASE58_ALPHABET.includes(address[i])) {
      return false;
    }
  }
  
  return true;
}

export function validateSolanaAddress(address: string): { valid: boolean; error?: string } {
  if (!address) {
    return { valid: false, error: 'Address is required' };
  }
  
  if (address.length < 43 || address.length > MAX_SOLANA_ADDRESS_LENGTH) {
    return { valid: false, error: `Address must be 43-44 characters long` };
  }
  
  for (let i = 0; i < address.length; i++) {
    if (!BASE58_ALPHABET.includes(address[i])) {
      return { valid: false, error: 'Address contains invalid characters (must be base58)' };
    }
  }
  
  return { valid: true };
}