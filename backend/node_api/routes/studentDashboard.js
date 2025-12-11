const express = require('express');
const router = express.Router();
const pool = require('../db/connection'); // Adjust path if needed
const { authenticateToken } = require('../middleware/auth');

// Student dashboard route
router.get('/dashboard', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    const conn = await pool.getConnection();

    // Get student's latest application
    const [applications] = await conn.query(`
      SELECT ha.*, h.name AS hostel_name, r.room_number
      FROM hostel_applications ha
      LEFT JOIN hostels h ON ha.hostel_id = h.id
      LEFT JOIN rooms r ON ha.room_id = r.id
      WHERE ha.user_id = ?
      ORDER BY ha.application_date DESC
      LIMIT 1
    `, [userId]);

    // Get fee info
    const [fees] = await conn.query(`
      SELECT sf.status, r.fee_per_month
      FROM student_fees sf
      JOIN rooms r ON sf.room_id = r.id
      WHERE sf.user_id = ?
      LIMIT 1
    `, [userId]);

    // Get recent complaints
    const [complaints] = await conn.query(`
      SELECT id, subject, status
      FROM complaints
      WHERE user_id = ?
      ORDER BY raised_on DESC
      LIMIT 5
    `, [userId]);

    conn.release();

    res.json({
      application: applications[0] || null,
      fee: fees[0] || null,
      complaints: complaints || [],
    });

  } catch (err) {
    console.error('Student dashboard error:', err);
    res.status(500).json({ message: 'Failed to load student dashboard' });
  }
});

module.exports = router;
