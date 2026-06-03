/**
 * Form validation utilities.
 */

export interface ValidationError {
  field: string;
  message: string;
}

export function validateRequired(value: unknown, fieldName: string): ValidationError | null {
  if (value === null || value === undefined || value === '') {
    return { field: fieldName, message: `${fieldName} is required` };
  }
  return null;
}

export function validateMinLength(
  value: string,
  minLength: number,
  fieldName: string
): ValidationError | null {
  if (value && value.length < minLength) {
    return {
      field: fieldName,
      message: `${fieldName} must be at least ${minLength} characters`,
    };
  }
  return null;
}

export function validateMaxLength(
  value: string,
  maxLength: number,
  fieldName: string
): ValidationError | null {
  if (value && value.length > maxLength) {
    return {
      field: fieldName,
      message: `${fieldName} must not exceed ${maxLength} characters`,
    };
  }
  return null;
}

/**
 * Extract placeholders from a prompt string (e.g., {field_name})
 * Note: API uses single curly braces, not double
 */
export function extractPlaceholders(prompt: string): string[] {
  const regex = /\{(\w+)\}/g;
  const placeholders: string[] = [];
  let match;

  while ((match = regex.exec(prompt)) !== null) {
    if (!placeholders.includes(match[1])) {
      placeholders.push(match[1]);
    }
  }

  return placeholders;
}

/**
 * Validate that all placeholders in a prompt have corresponding fields defined
 */
export function validatePromptPlaceholders(
  prompt: string,
  fieldKeys: string[]
): ValidationError[] {
  const errors: ValidationError[] = [];
  const placeholders = extractPlaceholders(prompt);

  for (const placeholder of placeholders) {
    if (!fieldKeys.includes(placeholder)) {
      errors.push({
        field: 'Prompt',
        message: `Placeholder "{${placeholder}}" does not have a corresponding field defined`,
      });
    }
  }

  return errors;
}

/**
 * Validate field key format (alphanumeric and underscores only)
 */
export function validateFieldKey(key: string): ValidationError | null {
  if (!key) {
    return { field: 'Key', message: 'Field key is required' };
  }

  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
    return {
      field: 'Key',
      message: 'Field key must start with a letter or underscore and contain only letters, numbers, and underscores',
    };
  }

  return null;
}

/**
 * Check for duplicate field keys
 */
export function validateUniqueKeys(keys: string[]): ValidationError[] {
  const seen = new Set<string>();
  const errors: ValidationError[] = [];

  for (const key of keys) {
    if (seen.has(key)) {
      errors.push({
        field: key,
        message: `Duplicate field key: "${key}"`,
      });
    }
    seen.add(key);
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Name → Auto Key generation (mirrors server-side logic from D79-D90)
// ---------------------------------------------------------------------------

const RESERVED_INPUT_KEYS = new Set(['error', 'status', 'id', '_id', 'type']);
const RESERVED_OUTPUT_KEYS = new Set(['items', 'error', 'status', 'id', '_id', 'type']);

/**
 * Generate a snake_case key from a friendly name.
 * Mirrors server-side key generation logic.
 */
export function generateKeyFromName(name: string): string {
  let key = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')  // Replace non-alnum with _
    .replace(/^_+|_+$/g, '')       // Trim leading/trailing _
    .replace(/_+/g, '_');           // Collapse multiple _

  // Ensure starts with letter or underscore
  if (key && /^[0-9]/.test(key)) {
    key = `_${key}`;
  }

  // Truncate to 60 chars (leaving room for collision suffix)
  if (key.length > 60) {
    key = key.substring(0, 60);
  }

  return key || 'field';
}

/**
 * Generate a unique key, appending collision suffix (_0, _1, etc.) if needed.
 */
export function generateUniqueKey(
  name: string,
  existingKeys: string[],
  reservedKeys: Set<string> = RESERVED_INPUT_KEYS
): string {
  const baseKey = generateKeyFromName(name);
  let key = baseKey;

  const allKeys = new Set([...existingKeys, ...reservedKeys]);
  let counter = 0;

  while (allKeys.has(key)) {
    key = `${baseKey}_${counter}`;
    counter++;
  }

  return key;
}

/**
 * Validate an input key matches the expected format.
 */
export function validateInputKey(key: string): ValidationError | null {
  if (!key) {
    return { field: 'Key', message: 'Input key is required' };
  }

  if (!/^[a-z_][a-z0-9_]*$/.test(key)) {
    return {
      field: 'Key',
      message: 'Input key must be lowercase snake_case (letters, digits, underscores; start with letter or _)',
    };
  }

  if (key.length > 64) {
    return {
      field: 'Key',
      message: 'Input key must not exceed 64 characters',
    };
  }

  if (RESERVED_INPUT_KEYS.has(key)) {
    return {
      field: 'Key',
      message: `"${key}" is a reserved key and cannot be used`,
    };
  }

  return null;
}

/**
 * Validate an output field key.
 */
export function validateOutputKey(key: string): ValidationError | null {
  if (!key) {
    return { field: 'Key', message: 'Output key is required' };
  }

  if (RESERVED_OUTPUT_KEYS.has(key)) {
    return {
      field: 'Key',
      message: `"${key}" is a reserved output key and cannot be used`,
    };
  }

  return null;
}

/**
 * Preview what auto-generated keys would look like for a list of names.
 * Useful for UI display of the Name → Key mapping.
 */
export function previewAutoKeys(names: string[]): Array<{ name: string; key: string }> {
  const keys: string[] = [];
  return names.map(name => {
    const key = generateUniqueKey(name, keys);
    keys.push(key);
    return { name, key };
  });
}
