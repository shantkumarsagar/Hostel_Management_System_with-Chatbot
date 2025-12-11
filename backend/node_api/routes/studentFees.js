const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

// GET student fee for current year
router.get('/', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    const [rows] = await db.query(`
      SELECT sf.id AS fee_id, sf.status,
             ha.name, ha.college_name, ha.university, ha.course,
             h.name AS hostel_name, r.room_number, r.fee_per_month
      FROM student_fees sf
      JOIN hostel_applications ha ON sf.application_id = ha.id
      JOIN hostels h ON sf.hostel_id = h.id
      JOIN rooms r ON sf.room_id = r.id
      WHERE sf.user_id = ? AND ha.application_status = 'approved'
    `, [userId]);

    if (rows.length === 0) return res.status(404).json({ message: 'No fee record found.' });

    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching fee:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST generate fee for student (only once per year)
router.post('/generate', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    // Check if approved application exists
    const [appData] = await db.query(`
      SELECT id AS application_id, hostel_id, room_id
      FROM hostel_applications
      WHERE user_id = ? AND application_status = 'approved'
    `, [userId]);

    if (appData.length === 0) {
      return res.status(404).json({ message: 'No approved application found.' });
    }

    const { application_id, hostel_id, room_id } = appData[0];

    // Check for duplicate fee
    const [existing] = await db.query(`
      SELECT id FROM student_fees
      WHERE user_id = ? AND application_id = ?
    `, [userId, application_id]);

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Fee already generated.' });
    }

    // Generate fee
    await db.query(`
      INSERT INTO student_fees (application_id, user_id, hostel_id, room_id, status)
      VALUES (?, ?, ?, ?, 'unpaid')
    `, [application_id, userId, hostel_id, room_id]);

    res.json({ message: 'Fee generated successfully.' });
  } catch (err) {
    console.error('Error generating fee:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT mark fee as paid
router.put('/pay/:feeId', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const feeId = req.params.feeId;

  try {
    const [fee] = await db.query(`
      SELECT * FROM student_fees WHERE id = ? AND user_id = ?
    `, [feeId, userId]);

    if (fee.length === 0) return res.status(404).json({ message: 'Fee record not found.' });

    if (fee[0].status === 'paid') return res.status(400).json({ message: 'Already paid.' });

    await db.query(`UPDATE student_fees SET status = 'paid' WHERE id = ?`, [feeId]);

    res.json({ message: 'Payment marked as paid.' });
  } catch (err) {
    console.error('Error marking fee as paid:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
