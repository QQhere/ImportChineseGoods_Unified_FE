import DOMPurify from 'dompurify';

export const sanitizeHtml = (input, config = {}) => {
  if (typeof input !== 'string') return input;

  const defaultConfig = {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    ALLOWED_ATTR: ['href'],
    ...config,
  };

  return DOMPurify.sanitize(input, defaultConfig);
};

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;

  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '');
};

export const sanitizeUrl = (url) => {
  if (!url) throw new Error('URL is required');

  try {
    const parsed = new URL(url);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Invalid URL protocol. Only http and https are allowed');
    }

    return parsed.href;
  } catch (error) {
    throw new Error('Invalid URL format');
  }
};

export const sanitizeNumber = (input, options = {}) => {
  const { min, max, defaultValue = 0 } = options;

  const num = Number(input);

  if (isNaN(num)) {
    return defaultValue;
  }

  if (min !== undefined && num < min) {
    return min;
  }

  if (max !== undefined && num > max) {
    return max;
  }

  return num;
};

export const sanitizeObject = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item));
  }

  const sanitized = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value);
    } else if (typeof value === 'object') {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
};

export const validateFile = (file, options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024,
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  } = options;

  if (!file) {
    throw new Error('No file provided');
  }

  if (file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    throw new Error(`File size exceeds ${maxSizeMB}MB limit`);
  }

  if (!allowedTypes.includes(file.type)) {
    const allowedTypesStr = allowedTypes
      .map((type) => type.split('/')[1])
      .join(', ')
      .toUpperCase();
    throw new Error(`Invalid file type. Only ${allowedTypesStr} files are allowed`);
  }

  return true;
};
