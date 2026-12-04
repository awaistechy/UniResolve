export const isEmail = value =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
export const validateLogin = ({email, password}) => {
  if (!isEmail(email)) return 'Enter a valid email address.';
  if (!password) return 'Enter your password.';
  return '';
};
export const validateRegistration = ({
  name,
  rollNumber,
  email,
  password,
  confirmPassword,
}) => {
  if ((name || '').trim().length < 3)
    return 'Name must contain at least 3 characters.';
  if (!(rollNumber || '').trim()) return 'Enter your roll number.';
  if (!isEmail(email)) return 'Enter a valid email address.';
  if ((password || '').length < 6)
    return 'Password must be at least 6 characters.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
};
export const friendlyAuthError = code =>
  ({
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-not-found': 'No account exists with this email.',
    'auth/wrong-password': 'Incorrect email or password.',
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Choose a password with at least 6 characters.',
    'auth/network-request-failed':
      'Network error. Check your internet connection.',
    'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
    'auth/user-disabled': 'This account has been disabled.',
  }[code] || 'Something went wrong. Please try again.');
