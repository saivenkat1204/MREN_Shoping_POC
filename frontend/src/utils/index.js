// Validation utilities
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateProductPrice = (price) => {
  return price && parseFloat(price) > 0;
};

export const validateImageFile = (file) => {
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB

  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'Please select a valid image file' };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, GIF, and WebP formats are allowed' };
  }

  if (file.size > MAX_SIZE) {
    return { valid: false, error: 'Image size should be less than 5MB' };
  }

  return { valid: true };
};

// String utilities
export const truncateText = (text, maxLength = 100) => {
  return text && text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
