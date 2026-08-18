// controllers/auth.controller.js
const { validationResult } = require('express-validator');
const AuthService = require('../services/auth.service');

// POST /api/auth/register
exports.register = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { username, password } = req.body;
    try {
        const result = await AuthService.register(username, password);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST /api/auth/login
exports.login = async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await AuthService.login(username, password);
        res.json(result);
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
};
