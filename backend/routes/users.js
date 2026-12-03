
const express = require('express');
const router = express.Router();

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { users } = require('../models/models');

const org = process.env.ORG_ID;

// Login endpoint
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Validate login input
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Username and password are required'
      });
    }

    // Find user within the organization
    const user = await users.findOne({
      username: username,
      org: org
    });

    if (!user) {
      return res.status(401).json({
        error: 'Invalid username or password'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        error: 'Invalid username or password'
      });
    }

    // Create authentication token
    const payload = {
      name: user.username,
      role: user.role,
      orgId: user.org.toString()
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
