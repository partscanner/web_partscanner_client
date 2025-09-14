// src/utils/oemParser.js

/**
 * Validates if a string looks like a valid OEM part number
 * @param {string} oemNumber - The OEM number to validate
 * @returns {boolean} - True if it looks like a valid OEM number
 */
function validateOEM(oemNumber) {
  if (!oemNumber || typeof oemNumber !== 'string') {
    return false;
  }

  const trimmed = oemNumber.trim();
  
  // Must be at least 3 characters long
  if (trimmed.length < 3) {
    return false;
  }

  // Must contain at least one letter and one number
  const hasLetter = /[A-Za-z]/.test(trimmed);
  const hasNumber = /[0-9]/.test(trimmed);
  
  if (!hasLetter || !hasNumber) {
    return false;
  }

  // Common OEM patterns:
  // - Alphanumeric with dashes: 123-456-789, ABC-123
  // - Alphanumeric with dots: 123.456.789, ABC.123
  // - Pure alphanumeric: 123ABC456, ABC123
  // - Mixed with special chars: 123-ABC-456, ABC_123
  
  const validPatterns = [
    /^[A-Z0-9\-\._]{3,20}$/i,  // Basic alphanumeric with common separators
    /^[0-9]{3,}[A-Z]{1,}[0-9]{0,}$/i,  // Numbers followed by letters
    /^[A-Z]{1,}[0-9]{3,}[A-Z]{0,}$/i,  // Letters followed by numbers
  ];

  return validPatterns.some(pattern => pattern.test(trimmed));
}

/**
 * Normalizes an OEM part number by removing extra spaces and converting to uppercase
 * @param {string} oemNumber - The OEM number to normalize
 * @returns {string} - Normalized OEM number
 */
function normalizeOEM(oemNumber) {
  if (!oemNumber || typeof oemNumber !== 'string') {
    return '';
  }

  return oemNumber.trim().toUpperCase();
}

/**
 * Extracts potential OEM numbers from a text string
 * @param {string} text - Text to search for OEM numbers
 * @returns {string[]} - Array of potential OEM numbers found
 */
function extractOEMNumbers(text) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Common OEM number patterns
  const patterns = [
    /[A-Z0-9]{3,}-[A-Z0-9]{2,}(?:-[A-Z0-9]{2,})?/g,  // 123-456-789 format
    /[A-Z0-9]{3,}\.[A-Z0-9]{2,}(?:\.[A-Z0-9]{2,})?/g,  // 123.456.789 format
    /[A-Z0-9]{4,}/g,  // General alphanumeric 4+ chars
  ];

  const matches = [];
  
  patterns.forEach(pattern => {
    const found = text.match(pattern);
    if (found) {
      matches.push(...found);
    }
  });

  // Filter and validate matches
  return matches
    .map(normalizeOEM)
    .filter(validateOEM)
    .filter((value, index, self) => self.indexOf(value) === index); // Remove duplicates
}

module.exports = {
  validateOEM,
  normalizeOEM,
  extractOEMNumbers
};
