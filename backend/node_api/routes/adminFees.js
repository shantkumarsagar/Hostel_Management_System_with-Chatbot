const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// GET all student fee records for admin
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT sf.id, sf.status, u.name AS student_name, h.name AS hostel_name,
             r.room_number, r.fee_per_month
      FROM student_fees sf
      JOIN hostel_applications ha ON sf.application_id = ha.id
      JOIN users u ON ha.user_id = u.id
      JOIN hostels h ON sf.hostel_id = h.id
      JOIN rooms r ON sf.room_id = r.id
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching admin fee records:', err.message);
    res.status(500).json({ message: 'Server error while fetching fees' });
  }
});

// DELETE a fee record by ID
router.delete('/:id', async (req, res) => {
  const feeId = req.params.id;

  try {
    const [result] = await db.query('DELETE FROM student_fees WHERE id = ?', [feeId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Fee record not found' });
    }

    res.json({ message: 'Fee record deleted successfully' });
  } catch (err) {
    console.error('Error deleting fee record:', err.message);
    res.status(500).json({ message: 'Server error while deleting fee' });
  }
});

module.exports = router;
