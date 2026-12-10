const { expect } = require('chai');
const { Contact, ApplicantContact, ApplicantContactProxy } = require('../contacts/applicantContact');

const volunteer = { name: 'Alex Lee', email: 'alex@example.com' };

describe('Contact', () => {
    it('cannot be instantiated directly', () => {
        expect(() => new Contact()).to.throw('Contact is abstract');
    });

    it('throws if a subclass does not implement getName/getEmail', () => {
        class Incomplete extends Contact {}
        const c = new Incomplete();
        expect(() => c.getName()).to.throw('getName() must be written in subclass');
        expect(() => c.getEmail()).to.throw('getEmail() must be written in subclass');
    });
});

describe('ApplicantContact', () => {
    it('returns the volunteer name and email', () => {
        const c = new ApplicantContact(volunteer);
        expect(c.getName()).to.equal('Alex Lee');
        expect(c.getEmail()).to.equal('alex@example.com');
        expect(c).to.be.instanceOf(Contact);
    });

    it('serialises name and email', () => {
        expect(JSON.parse(JSON.stringify(new ApplicantContact(volunteer))))
            .to.deep.equal({ name: 'Alex Lee', email: 'alex@example.com' });
    });

    it('throws a clear error when volunteer is missing', () => {
        expect(() => new ApplicantContact(null)).to.throw('ApplicantContact requires a volunteer');
        expect(() => new ApplicantContact()).to.throw('ApplicantContact requires a volunteer');
    });
});

describe('ApplicantContactProxy', () => {
    it('reveals the email when the application is approved', () => {
        const p = new ApplicantContactProxy(volunteer, 'approved');
        expect(p.getName()).to.equal('Alex Lee');
        expect(p.getEmail()).to.equal('alex@example.com');
        expect(p.toJSON()).to.deep.equal({ name: 'Alex Lee', email: 'alex@example.com' });
    });

    ['pending', 'rejected', 'withdrawn', undefined, 'accepted'].forEach((status) => {
        it(`hides the email when status is ${status}`, () => {
            const p = new ApplicantContactProxy(volunteer, status);
            expect(p.getName()).to.equal('Alex Lee');
            expect(p.getEmail()).to.equal(null);
            expect(JSON.parse(JSON.stringify(p))).to.deep.equal({ name: 'Alex Lee' });
        });
    });

    it('does not expose the real contact or status as properties', () => {
        const p = new ApplicantContactProxy(volunteer, 'pending');
        expect(Object.keys(p)).to.be.empty;
        expect(JSON.stringify(p)).to.not.include('alex@example.com');
    });

    it('throws a clear error when volunteer is missing', () => {
        expect(() => new ApplicantContactProxy(null, 'approved')).to.throw('ApplicantContact requires a volunteer');
    });
});
