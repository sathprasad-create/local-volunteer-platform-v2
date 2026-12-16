const chai = require('chai');
const chaiHttp = require('chai-http');
const sinon = require('sinon');
const jwt = require('jsonwebtoken');

chai.use(chaiHttp);
const { expect } = chai;

process.env.JWT_SECRET = 'test-secret';
const app = require('../server');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');

const opp = (overrides = {}) => ({
    _id: 'opp1', organiser: 'o1', title: 'Beach clean-up', closedAt: null, closesAt: '2030-11-26',
    capacity: 5, approvedCount: 2, ...overrides,
});

const signInAs = (id, role = 'organiser') => {
    sinon.stub(User, 'findById').returns({ select: sinon.stub().resolves({ _id: id, role }) });
    return jwt.sign({ id }, 'test-secret');
};

const stubApproved = (rows) => {
    const sort = sinon.stub().resolves(rows);
    return sinon.stub(Application, 'find').returns({ populate: sinon.stub().returns({ sort }) });
};

describe('Event roster', () => {
    afterEach(() => sinon.restore());

    it('lists only approved volunteers, with their names and emails', async () => {
        const token = signInAs('o1');
        sinon.stub(Opportunity, 'findById').resolves(opp());
        const find = stubApproved([
            { volunteer: { name: 'Sam', email: 'sam@example.com' }, status: 'approved' },
            { volunteer: { name: 'Priya', email: 'priya@example.com' }, status: 'approved' },
        ]);
        const res = await chai.request(app).get('/api/opportunities/opp1/roster').set('Authorization', `Bearer ${token}`);
        expect(res).to.have.status(200);
        expect(find.firstCall.args[0].status).to.equal('approved');
        expect(res.body.volunteers).to.deep.equal([
            { name: 'Sam', email: 'sam@example.com' },
            { name: 'Priya', email: 'priya@example.com' },
        ]);
        expect(res.body.opportunity.approvedCount).to.equal(2);
        expect(res.body.opportunity.capacity).to.equal(5);
    });

    it('leaves out an approved volunteer whose account no longer exists', async () => {
        const token = signInAs('o1');
        sinon.stub(Opportunity, 'findById').resolves(opp());
        stubApproved([
            { volunteer: { name: 'Sam', email: 'sam@example.com' }, status: 'approved' },
            { volunteer: null, status: 'approved' },
        ]);
        const res = await chai.request(app).get('/api/opportunities/opp1/roster').set('Authorization', `Bearer ${token}`);
        expect(res).to.have.status(200);
        expect(res.body.volunteers).to.have.lengthOf(1);
    });

    it('gives an empty list when nobody has been approved yet', async () => {
        const token = signInAs('o1');
        sinon.stub(Opportunity, 'findById').resolves(opp({ approvedCount: 0 }));
        stubApproved([]);
        const res = await chai.request(app).get('/api/opportunities/opp1/roster').set('Authorization', `Bearer ${token}`);
        expect(res).to.have.status(200);
        expect(res.body.volunteers).to.deep.equal([]);
    });

    it('blocks an organiser who does not own the event', async () => {
        const token = signInAs('o2');
        sinon.stub(Opportunity, 'findById').resolves(opp());
        const res = await chai.request(app).get('/api/opportunities/opp1/roster').set('Authorization', `Bearer ${token}`);
        expect(res).to.have.status(403);
        expect(res.body).to.not.have.property('volunteers');
    });

    it('says not found for an event that does not exist', async () => {
        const token = signInAs('o1');
        sinon.stub(Opportunity, 'findById').resolves(null);
        const res = await chai.request(app).get('/api/opportunities/nope/roster').set('Authorization', `Bearer ${token}`);
        expect(res).to.have.status(404);
    });

    it('blocks volunteers from opening a roster', async () => {
        const token = signInAs('v1', 'volunteer');
        const res = await chai.request(app).get('/api/opportunities/opp1/roster').set('Authorization', `Bearer ${token}`);
        expect(res).to.have.status(403);
    });

    it('asks for a login when there is no token', async () => {
        const res = await chai.request(app).get('/api/opportunities/opp1/roster');
        expect(res).to.have.status(401);
    });
});