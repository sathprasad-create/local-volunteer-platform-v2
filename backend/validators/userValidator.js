const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegistration = (input) => {
    const errors = {};

    const name = (input.name || '').trim();
    if (!name) errors.name = 'Name is required';

    const email = (input.email || '').trim();
    if (!email) errors.email = 'Email is required';
    else if (!EMAIL_PATTERN.test(email)) errors.email = 'Email must be a valid email address';

    if (!input.password) errors.password = 'Password is required';

    return errors;
};

module.exports = { validateRegistration };
