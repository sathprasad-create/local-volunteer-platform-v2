const { expect } = require('chai');
const sinon = require('sinon');
const os = require('os');
const { getHealth } = require('../controllers/healthController');

describe('getHealth', () => {
    afterEach(() => sinon.restore());

    it('reports ok and the name of the server that answered', () => {
        sinon.stub(os, 'hostname').returns('ip-172-31-1-10');
        const res = { json: sinon.stub() };

        getHealth({}, res);

        expect(res.json.calledOnce).to.equal(true);
        expect(res.json.firstCall.args[0]).to.deep.equal({ status: 'ok', instance: 'ip-172-31-1-10' });
    });
});