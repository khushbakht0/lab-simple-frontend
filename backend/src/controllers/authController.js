const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/db');

// POST /api/auth/signup
async function signup(req, res) {
  const { organization_name, industry_type, email, password } = req.body;

  if (!organization_name || !email || !password) {
    return res.status(400).json({ message: 'organization_name, email, and password are required.' });
  }

  try {
    const pool = await getPool();

    // Check if email already exists
    const existing = await pool.request()
      .input('email', sql.VarChar, email)
      .query('SELECT organization_id FROM Organization WHERE email = @email');

    if (existing.recordset.length > 0) {
      return res.status(409).json({ message: 'An organization with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.request()
      .input('organization_name', sql.VarChar, organization_name)
      .input('industry_type', sql.VarChar, industry_type || null)
      .input('email', sql.VarChar, email)
      .input('password', sql.VarChar, hashedPassword)
      .query(`
        INSERT INTO Organization (organization_name, industry_type, email, password)
        OUTPUT INSERTED.organization_id, INSERTED.organization_name, INSERTED.email
        VALUES (@organization_name, @industry_type, @email, @password)
      `);

    const org = result.recordset[0];
    const token = jwt.sign(
      { organization_id: org.organization_id, email: org.email },
      process.env.JWT_SECRET || 'superdog_secret',
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Organization registered successfully.',
      token,
      organization: {
        organization_id: org.organization_id,
        organization_name: org.organization_name,
        email: org.email,
      },
    });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

// POST /api/auth/signin
async function signin(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const pool = await getPool();

    const result = await pool.request()
      .input('email', sql.VarChar, email)
      .query(`
        SELECT organization_id, organization_name, email, password
        FROM Organization
        WHERE email = @email
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const org = result.recordset[0];
    const passwordMatch = await bcrypt.compare(password, org.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { organization_id: org.organization_id, email: org.email },
      process.env.JWT_SECRET || 'superdog_secret',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Signed in successfully.',
      token,
      organization: {
        organization_id: org.organization_id,
        organization_name: org.organization_name,
        email: org.email,
      },
    });
  } catch (err) {
    console.error('Signin error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

module.exports = { signup, signin };
