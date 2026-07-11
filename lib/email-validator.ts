/**
 * Email and Gmail validation module
 */

export interface ValidationResult {
  isValid: boolean;
  error: string | null;
  suggestion?: string;
}

const COMMON_GMAIL_TYPOS: Record<string, string> = {
  "gmal.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail": "gmail.com",
  "gmailcom": "gmail.com",
  "gmaill": "gmail.com",
};

/**
 * Validates a general email address syntax
 */
export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return { isValid: false, error: "Email address is required." };
  }

  if (!trimmed.includes("@")) {
    return { isValid: false, error: "Email must include '@' (e.g. name@gmail.com)." };
  }

  const parts = trimmed.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { isValid: false, error: "Please enter a complete email address." };
  }

  const [local, domain] = parts;

  if (local.length > 64) {
    return { isValid: false, error: "Username part of email is too long." };
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, error: "Invalid email format. Example: name@example.com" };
  }

  // Check domain typos
  const domainLower = domain.toLowerCase();
  if (COMMON_GMAIL_TYPOS[domainLower]) {
    const suggestedDomain = COMMON_GMAIL_TYPOS[domainLower];
    const suggestedEmail = `${local}@${suggestedDomain}`;
    return {
      isValid: false,
      error: `Typo in domain. Did you mean ${suggestedEmail}?`,
      suggestion: suggestedEmail,
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validates specifically a Gmail or Google Account address
 */
export function validateGmail(email: string): ValidationResult {
  const generalResult = validateEmail(email);
  if (!generalResult.isValid) {
    return generalResult;
  }

  const trimmed = email.trim().toLowerCase();
  const domain = trimmed.split("@")[1];

  const isStandardGmail = domain === "gmail.com";

  if (!isStandardGmail) {
    const local = trimmed.split("@")[0];
    const suggestedEmail = `${local}@gmail.com`;
    return {
      isValid: false,
      error: `Please enter a valid Gmail address ending in @gmail.com.`,
      suggestion: suggestedEmail,
    };
  }

  return { isValid: true, error: null };
}
