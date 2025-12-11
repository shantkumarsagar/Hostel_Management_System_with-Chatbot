const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

// Submit a new complaint
router.post('/', async (req, res) => {
  const user_id = req.user.id;
  const { subject, description } = req.body;

  try {
    const [applications] = await db.query(
      `SELECT id, hostel_id, room_id FROM hostel_applications 
       WHERE user_id = ? AND application_status = 'approved' LIMIT 1`,
      [user_id]
    );

    if (applications.length === 0) {
      return res.status(400).json({ message: 'No approved hostel application found for this user.' });
    }

    const { hostel_id, room_id } = applications[0];

    await db.query(
      `INSERT INTO complaints (user_id, hostel_id, room_id, subject, description)
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, hostel_id, room_id, subject, description]
    );

    res.status(201).json({ message: 'Complaint submitted successfully' });
  } catch (err) {
    console.error('Error submitting complaint:', err.message);
    res.status(500).json({ message: 'Server error while submitting complaint' });
  }
});

// Get all complaints by user with hostel and room info
router.get('/', async (req, res) => {
  const user_id = req.user.id;

  try {
    const [rows] = await db.query(
      `SELECT c.id, c.subject, c.description, c.status, c.raised_on, c.resolved_on, c.admin_remark,
              h.name AS hostel_name, r.room_number
       FROM complaints c
       JOIN hostels h ON c.hostel_id = h.id
       JOIN rooms r ON c.room_id = r.id
       WHERE c.user_id = ?
       ORDER BY c.raised_on DESC`,
      [user_id]
    );

    res.json(rows);
  } catch (err) {
    console.error('Error fetching complaints:', err.message);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
});

module.exports = router;
