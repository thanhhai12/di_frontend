// Validation utilities for admin forms
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateGroupName = (name) => {
  return name && name.trim().length >= 2;
};

export const validateUserInvite = (formData) => {
  const errors = {};
  
  if (!formData.email) {
    errors.email = 'Email is required';
  } else if (!validateEmail(formData.email)) {
    errors.email = 'Invalid email format';
  }
  
  if (!formData.role) {
    errors.role = 'Role is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateGroup = (formData) => {
  const errors = {};
  
  if (!formData.name) {
    errors.name = 'Group name is required';
  } else if (!validateGroupName(formData.name)) {
    errors.name = 'Group name must be at least 2 characters';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
