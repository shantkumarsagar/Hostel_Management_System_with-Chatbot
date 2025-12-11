const express = require('express');
const router = express.Router();
const db = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

// GET: Fetch student allotment details
router.get('/', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    const [result] = await db.query(
      `SELECT ha.*, h.name AS hostel_name, r.room_number
       FROM hostel_applications ha
       JOIN hostels h ON ha.hostel_id = h.id
       JOIN rooms r ON ha.room_id = r.id
       WHERE ha.user_id = ?`,
      [userId]
    );

    if (result.length === 0) return res.status(404).json({ message: 'No application found' });

    res.json(result[0]);
  } catch (err) {
    console.error('Fetch error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT: Update student info in hostel_applications table
router.put('/', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const {
    name, email, mobile, gender, dob,
    college_name, university, course, year,
    tenth_percent, twelfth_percent
  } = req.body;

  try {
    await db.query(
      `UPDATE hostel_applications
       SET name = ?, email = ?, mobile = ?, gender = ?, dob = ?,
           college_name = ?, university = ?, course = ?, year = ?,
           tenth_percent = ?, twelfth_percent = ?
       WHERE user_id = ?`,
      [
        name,
        email,
        mobile,
        gender,
        dob ? dob.split('T')[0] : null, // ✅ format date for MySQL DATE type
        college_name,
        university,
        course,
        year,
        tenth_percent,
        twelfth_percent,
        userId
      ]
    );

    res.json({ message: 'Information updated successfully' });
  } catch (err) {
    console.error('Update error:', err.message);
    res.status(500).json({ message: 'Update failed' });
  }
});

module.exports = router;
