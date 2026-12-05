const { expect } = require('chai');
const { validateRegistration } = require('../validators/userValidator');

describe('validateRegistration', () => {
    it('accepts a complete, valid sign-up', () => {
        const errors = validateRegistration({ name: 'Mal', email: 'mal@test.com', password: 'secret123' });
        expect(errors).to.deep.equal({});
    });

    it('reports every missing field', () => {
        const errors = validateRegistration({});
        expect(errors).to.have.all.keys('name', 'email', 'password');
    });

    it('rejects a badly formatted email', () => {
        const errors = validateRegistration({ name: 'Mal', email: 'not-an-email', password: 'secret123' });
        expect(errors.email).to.equal('Email must be a valid email address');
    });

    it('treats a name of only spaces as missing', () => {
        const errors = validateRegistration({ name: '   ', email: 'mal@test.com', password: 'secret123' });
        expect(errors.name).to.equal('Name is required');
    });
});
