const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// Get all complaints with student and hostel details
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, u.name AS student_name, h.name AS hostel_name, r.room_number
       FROM complaints c
       JOIN users u ON c.user_id = u.id
       JOIN hostels h ON c.hostel_id = h.id
       JOIN rooms r ON c.room_id = r.id
       ORDER BY c.raised_on DESC`
    );

    res.json(rows);
  } catch (err) {
    console.error('Error fetching admin complaints:', err.message);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
});

// Update complaint status and admin remark
router.put('/:id', async (req, res) => {
  const { status, admin_remark } = req.body;
  const { id } = req.params;

  try {
    const resolved_on = status === 'resolved' ? new Date() : null;

    await db.query(
      `UPDATE complaints 
       SET status = ?, admin_remark = ?, resolved_on = ?
       WHERE id = ?`,
      [status, admin_remark || '', resolved_on, id]
    );

    res.json({ message: 'Complaint updated successfully' });
  } catch (err) {
    console.error('Error updating complaint:', err.message);
    res.status(500).json({ message: 'Server error while updating complaint' });
  }
});

module.exports = router;
