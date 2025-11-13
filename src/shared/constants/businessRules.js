/**
 * Business rules and constants
 * Centralized configuration for business logic
 */

export const BUSINESS_RULES = {
  // Purchase fee calculation
  PURCHASE_FEE: {
    RATE: 0.03, // 3%
    MIN_FEE: 10000, // 10,000 VND minimum
  },

  // Order management
  ORDER: {
    MIN_DEPOSIT_RATE: 0.5, // 50% minimum deposit
    CANCELLATION_TIME_LIMIT: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    MAX_PRODUCTS_PER_ORDER: 100,
  },

  // File upload
  FILE_UPLOAD: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    MAX_IMAGES_PER_PRODUCT: 5,
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_PAGE_SIZE: 50,
    DEFAULT_PAGE_SIZE_SMALL: 10,
    PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
    PAGE_SIZE_OPTIONS_SMALL: [10, 20, 50],
    MAX_PAGE_SIZE: 100,
  },

  // Search
  SEARCH: {
    MIN_QUERY_LENGTH: 2,
    DEBOUNCE_DELAY: 500, // milliseconds
  },

  // Currency
  CURRENCY: {
    VND: {
      symbol: '₫',
      locale: 'vi-VN',
      decimals: 0,
    },
    CNY: {
      symbol: '¥',
      locale: 'zh-CN',
      decimals: 2,
    },
  },

  // Validation
  VALIDATION: {
    PASSWORD: {
      MIN_LENGTH: 6,
      MAX_LENGTH: 50,
      REQUIRE_UPPERCASE: false,
      REQUIRE_LOWERCASE: false,
      REQUIRE_NUMBER: false,
      REQUIRE_SPECIAL_CHAR: false,
    },
    USERNAME: {
      MIN_LENGTH: 3,
      MAX_LENGTH: 50,
      PATTERN: /^[a-zA-Z0-9_]+$/,
    },
    EMAIL: {
      PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    PHONE: {
      PATTERN: /^[0-9]{10,11}$/,
    },
  },

  // Status
  ORDER_STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled',
  },

  COMPLAINT_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    RESOLVED: 'resolved',
    REJECTED: 'rejected',
  },

  TRANSACTION_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled',
  },
};

/**
 * Calculate purchase fee based on commodity value
 * @param {number} commodityValue - Total commodity value in VND
 * @returns {number} Purchase fee in VND
 */
export const calculatePurchaseFee = (commodityValue) => {
  const fee = commodityValue * BUSINESS_RULES.PURCHASE_FEE.RATE;
  return Math.round(Math.max(fee, BUSINESS_RULES.PURCHASE_FEE.MIN_FEE));
};

/**
 * Calculate minimum deposit required
 * @param {number} totalAmount - Total order amount
 * @returns {number} Minimum deposit required
 */
export const calculateMinDeposit = (totalAmount) => {
  return Math.round(totalAmount * BUSINESS_RULES.ORDER.MIN_DEPOSIT_RATE);
};

/**
 * Check if order can be cancelled
 * @param {Date|string} orderDate - Order creation date
 * @returns {boolean} Whether order can be cancelled
 */
export const canCancelOrder = (orderDate) => {
  const orderTime = new Date(orderDate).getTime();
  const now = Date.now();
  const timeDiff = now - orderTime;

  return timeDiff <= BUSINESS_RULES.ORDER.CANCELLATION_TIME_LIMIT;
};

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (VND or CNY)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = 'VND') => {
  const config = BUSINESS_RULES.CURRENCY[currency];

  if (!config) {
    return `${amount}`;
  }

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  }).format(amount);
};
