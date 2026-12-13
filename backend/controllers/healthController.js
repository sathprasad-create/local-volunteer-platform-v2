const os = require('os');

const getHealth = (req, res) => {
    res.json({ status: 'ok', instance: os.hostname() });
};

module.exports = { getHealth };