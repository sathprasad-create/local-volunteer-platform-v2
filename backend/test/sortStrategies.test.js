
const chai = require('chai');
const chaiHttp = require('chai-http');
const sinon = require('sinon');
const jwt = require('jsonwebtoken');
const { SortStrategy, getSortStrategy } = require('../strategies/sortStrategies');

chai.use(chaiHttp);
const { expect } = chai;

process.env.JWT_SECRET = 'test-secret';
const app = require('../server');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');

const list = [
    { title: 'Dune restoration', eventDate: '2026-12-20', createdAt: '2026-12-01' },
    { title: 'Beach clean-up', eventDate: '2026-12-15', createdAt: '2026-12-05' },
    { title: 'Park planting', eventDate: '2026-12-18', createdAt: '2026-11-20' },
];

describe('FR-SORT-01: Sort strategies', () => {
    it('soonest puts the earliest event first', () => {
        const titles = getSortStrategy('soonest').sort(list).map((o) => o.title);
        expect(titles).to.deep.equal(['Beach clean-up', 'Park planting', 'Dune restoration']);
    });

    it('newest puts the most recently posted first', () => {
        const titles = getSortStrategy('newest').sort(list).map((o) => o.title);
        expect(titles).to.deep.equal(['Beach clean-up', 'Dune restoration', 'Park planting']);
    });

    it('returns null for an unknown sort option', () => {
        expect(getSortStrategy('banana')).to.equal(null);
    });

    it('does not change the original list', () => {
        getSortStrategy('newest').sort(list);
        expect(list[0].title).to.equal('Dune restoration');
    });

    it('the base class cannot sort on its own', () => {
        expect(() => new SortStrategy().sort(list)).to.throw();
    });
});

describe('FR-SORT-01: GET /api/opportunities?sort=', () => {
    afterEach(() => sinon.restore());

    const signInAs = (id, role) => {
        sinon.stub(User, 'findById').returns({
            select: sinon.stub().resolves({ _id: id, role })
        });
        return jwt.sign({ id }, 'test-secret');
    };

    it('returns 200 and the newest first for sort=newest', async () => {
        const token = signInAs('v1', 'volunteer');
        const sort = sinon.stub().resolves(list);

        sinon.stub(Opportunity, 'find').returns({
            select: sinon.stub().returns({ sort })
        });

        const res = await chai.request(app)
            .get('/api/opportunities?sort=newest')
            .set('Authorization', `Bearer ${token}`);

        expect(res).to.have.status(200);
        expect(res.body[0].title).to.equal('Beach clean-up');
    });

    it('returns 400 for an unknown sort option', async () => {
        const token = signInAs('v1', 'volunteer');

        const res = await chai.request(app)
            .get('/api/opportunities?sort=banana')
            .set('Authorization', `Bearer ${token}`);

        expect(res).to.have.status(400);
        expect(res.body.message).to.equal('Sort must be soonest or newest');
    });

    it('defaults to soonest event when no sort option is provided', async () => {
        const token = signInAs('v1', 'volunteer');
        const sort = sinon.stub().resolves(list);

        sinon.stub(Opportunity, 'find').returns({
            select: sinon.stub().returns({ sort })
        });

        const res = await chai.request(app)
            .get('/api/opportunities')
            .set('Authorization', `Bearer ${token}`);

        expect(res).to.have.status(200);
        expect(res.body.map((o) => o.title)).to.deep.equal([
            'Beach clean-up',
            'Park planting',
            'Dune restoration'
        ]);
    });
});
