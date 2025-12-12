/**
 * Common validation rules for Ant Design Forms
 * Centralized validation to avoid code duplication
 */

// ==================== REGEX PATTERNS ====================

export const PATTERNS = {
  email: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
  phone: /^(0|\+84)[0-9]{9,10}$/,
  username: /^[a-zA-Z0-9_]+$/,
  name: /^[a-zA-ZÀ-ỹ\s]+$/,
  // Mật khẩu phải có: ít nhất 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  alphanumeric: /^[a-zA-Z0-9]+$/,
};

// ==================== VALIDATION MESSAGES ====================

export const MESSAGES = {
  required: (fieldName) => `Vui lòng nhập ${fieldName}`,
  invalid: (fieldName) => `${fieldName} không hợp lệ`,
  min: (fieldName, min) => `${fieldName} phải có ít nhất ${min} ký tự`,
  max: (fieldName, max) => `${fieldName} không được quá ${max} ký tự`,
  minMax: (fieldName, min, max) => `${fieldName} phải từ ${min} đến ${max} ký tự`,

  // Specific messages
  emailInvalid: 'Email không đúng định dạng',
  emailRequired: 'Vui lòng nhập email',
  passwordRequired: 'Vui lòng nhập mật khẩu',
  passwordMin: (min = 6) => `Mật khẩu phải có ít nhất ${min} ký tự`,
  passwordMax: (max = 20) => `Mật khẩu không được quá ${max} ký tự`,
  passwordPattern:
    'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt (@$!%*?&)',
  passwordMismatch: 'Mật khẩu xác nhận không khớp',

  phoneInvalid: 'Số điện thoại không hợp lệ (VD: 0912345678)',
  phoneRequired: 'Vui lòng nhập số điện thoại',

  nameInvalid: 'Họ và tên chỉ chứa chữ cái và khoảng trắng',
  nameRequired: 'Vui lòng nhập họ và tên',

  usernameInvalid: 'Tên đăng nhập chỉ chứa chữ cái, số và dấu gạch dưới',
  usernameRequired: 'Vui lòng nhập tên đăng nhập',
};

// ==================== COMMON VALIDATION RULES ====================

/**
 * Email validation rules
 * @param {Object} options - Customization options
 * @param {boolean} options.required - Is field required (default: true)
 * @returns {Array} Array of validation rules
 */
export const emailRules = ({ required = true } = {}) => {
  const rules = [];

  if (required) {
    rules.push({
      required: true,
      message: MESSAGES.emailRequired,
    });
  }

  // Chỉ sử dụng pattern validation thay vì cả type và pattern
  // để tránh hiện 2 lỗi cùng lúc
  rules.push({
    pattern: PATTERNS.email,
    message: MESSAGES.emailInvalid,
  });

  return rules;
};

/**
 * Password validation rules
 * @param {Object} options - Customization options
 * @param {boolean} options.required - Is field required (default: true)
 * @param {number} options.min - Minimum length (default: 6)
 * @param {number} options.max - Maximum length (default: 20)
 * @param {boolean} options.requirePattern - Require alphanumeric pattern (default: false)
 * @returns {Array} Array of validation rules
 */
export const passwordRules = ({
  required = true,
  min = 6,
  max = 20,
  requirePattern = false,
} = {}) => {
  const rules = [];

  if (required) {
    rules.push({
      required: true,
      message: MESSAGES.passwordRequired,
    });
  }

  // Gộp validation min, max, pattern vào 1 rule để tránh hiện nhiều lỗi cùng lúc
  rules.push({
    validator: (_, value) => {
      if (!value) return Promise.resolve();

      if (value.length < min) {
        return Promise.reject(new Error(MESSAGES.passwordMin(min)));
      }
      if (max && value.length > max) {
        return Promise.reject(new Error(MESSAGES.passwordMax(max)));
      }
      if (requirePattern && !PATTERNS.password.test(value)) {
        return Promise.reject(new Error(MESSAGES.passwordPattern));
      }
      return Promise.resolve();
    },
  });

  return rules;
};

/**
 * Password confirmation validation rules
 * @param {string} passwordFieldName - Name of the password field to match against (default: 'password')
 * @returns {Array} Array of validation rules
 */
export const confirmPasswordRules = (passwordFieldName = 'password') => [
  {
    required: true,
    message: 'Vui lòng xác nhận mật khẩu',
  },
  ({ getFieldValue }) => ({
    validator(_, value) {
      if (!value || getFieldValue(passwordFieldName) === value) {
        return Promise.resolve();
      }
      return Promise.reject(new Error(MESSAGES.passwordMismatch));
    },
  }),
];

/**
 * Phone number validation rules
 * @param {Object} options - Customization options
 * @param {boolean} options.required - Is field required (default: true)
 * @returns {Array} Array of validation rules
 */
export const phoneRules = ({ required = true } = {}) => {
  const rules = [];

  if (required) {
    rules.push({
      required: true,
      message: MESSAGES.phoneRequired,
    });
  }

  rules.push({
    pattern: PATTERNS.phone,
    message: MESSAGES.phoneInvalid,
  });

  return rules;
};

/**
 * Name validation rules
 * @param {Object} options - Customization options
 * @param {boolean} options.required - Is field required (default: true)
 * @param {number} options.min - Minimum length (default: 2)
 * @param {number} options.max - Maximum length (default: 100)
 * @returns {Array} Array of validation rules
 */
export const nameRules = ({ required = true, min = 2, max = 100 } = {}) => {
  const rules = [];

  if (required) {
    rules.push({
      required: true,
      message: MESSAGES.nameRequired,
    });
  }

  // Gộp validation min, max, pattern vào 1 rule để tránh hiện nhiều lỗi cùng lúc
  rules.push({
    validator: (_, value) => {
      if (!value) return Promise.resolve();

      if (value.length < min) {
        return Promise.reject(new Error(MESSAGES.min('Họ và tên', min)));
      }
      if (value.length > max) {
        return Promise.reject(new Error(MESSAGES.max('Họ và tên', max)));
      }
      if (!PATTERNS.name.test(value)) {
        return Promise.reject(new Error(MESSAGES.nameInvalid));
      }
      return Promise.resolve();
    },
  });

  return rules;
};

/**
 * Username validation rules
 * @param {Object} options - Customization options
 * @param {boolean} options.required - Is field required (default: true)
 * @param {number} options.min - Minimum length (default: 3)
 * @param {number} options.max - Maximum length (default: 50)
 * @returns {Array} Array of validation rules
 */
export const usernameRules = ({ required = true, min = 3, max = 50 } = {}) => {
  const rules = [];

  if (required) {
    rules.push({
      required: true,
      message: MESSAGES.usernameRequired,
    });
  }

  // Gộp validation min, max, pattern vào 1 rule để tránh hiện nhiều lỗi cùng lúc
  rules.push({
    validator: (_, value) => {
      if (!value) return Promise.resolve();

      if (value.length < min) {
        return Promise.reject(new Error(MESSAGES.min('Tên đăng nhập', min)));
      }
      if (max && value.length > max) {
        return Promise.reject(new Error(MESSAGES.max('Tên đăng nhập', max)));
      }
      if (!PATTERNS.username.test(value)) {
        return Promise.reject(new Error(MESSAGES.usernameInvalid));
      }
      return Promise.resolve();
    },
  });

  return rules;
};

/**
 * Generic required field validation
 * @param {string} fieldName - Display name of the field
 * @returns {Array} Array of validation rules
 */
export const requiredRule = (fieldName) => [
  {
    required: true,
    message: MESSAGES.required(fieldName),
  },
];

/**
 * Generic min-max length validation
 * @param {string} fieldName - Display name of the field
 * @param {number} min - Minimum length
 * @param {number} max - Maximum length
 * @returns {Array} Array of validation rules
 */
export const lengthRules = (fieldName, min, max) => {
  const rules = [];

  if (min) {
    rules.push({
      min,
      message: MESSAGES.min(fieldName, min),
    });
  }

  if (max) {
    rules.push({
      max,
      message: MESSAGES.max(fieldName, max),
    });
  }

  return rules;
};

/**
 * Generic pattern validation
 * @param {RegExp} pattern - Regex pattern
 * @param {string} message - Error message
 * @returns {Object} Validation rule
 */
export const patternRule = (pattern, message) => ({
  pattern,
  message,
});

// ==================== CUSTOM VALIDATORS ====================

/**
 * Custom async validator for unique values (e.g., email, username)
 * @param {Function} checkFunction - Async function to check uniqueness
 * @param {string} errorMessage - Error message to show
 * @returns {Object} Validator rule
 */
export const uniqueValidator = (checkFunction, errorMessage = 'Giá trị đã tồn tại') => ({
  validator: async (_, value) => {
    if (!value) return Promise.resolve();

    const isUnique = await checkFunction(value);
    if (!isUnique) {
      return Promise.reject(new Error(errorMessage));
    }
    return Promise.resolve();
  },
});

/**
 * Validator for matching two fields
 * @param {string} fieldName - Name of the field to match against
 * @param {string} errorMessage - Error message to show
 * @returns {Function} Validator function
 */
export const matchFieldValidator = (fieldName, errorMessage = 'Giá trị không khớp') => {
  return ({ getFieldValue }) => ({
    validator(_, value) {
      if (!value || getFieldValue(fieldName) === value) {
        return Promise.resolve();
      }
      return Promise.reject(new Error(errorMessage));
    },
  });
};

/**
 * Validator for numeric values
 * @param {Object} options - Options
 * @param {number} options.min - Minimum value
 * @param {number} options.max - Maximum value
 * @returns {Object} Validator rule
 */
export const numericValidator = ({ min, max } = {}) => ({
  validator: (_, value) => {
    if (!value) return Promise.resolve();

    const num = Number(value);
    if (isNaN(num)) {
      return Promise.reject(new Error('Giá trị phải là số'));
    }

    if (min !== undefined && num < min) {
      return Promise.reject(new Error(`Giá trị phải >= ${min}`));
    }

    if (max !== undefined && num > max) {
      return Promise.reject(new Error(`Giá trị phải <= ${max}`));
    }

    return Promise.resolve();
  },
});

// ==================== EXPORT DEFAULT ====================

export default {
  PATTERNS,
  MESSAGES,
  emailRules,
  passwordRules,
  confirmPasswordRules,
  phoneRules,
  nameRules,
  usernameRules,
  requiredRule,
  lengthRules,
  patternRule,
  uniqueValidator,
  matchFieldValidator,
  numericValidator,
};
