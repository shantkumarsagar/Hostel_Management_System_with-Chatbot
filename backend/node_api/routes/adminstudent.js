const express = require('express');
const router = express.Router();
const db = require('../db/connection'); // Your MySQL connection

// GET all student applications
router.get('/', async (req, res) => {
  try {
    const [applications] = await db.query(
      `SELECT ha.*, u.name AS student_name, u.email AS student_email, h.name AS hostel_name, r.room_number
       FROM hostel_applications ha
       JOIN users u ON ha.user_id = u.id
       JOIN hostels h ON ha.hostel_id = h.id
       JOIN rooms r ON ha.room_id = r.id`
    );
    res.json(applications);
  } catch (err) {
    console.error('Error fetching applications:', err.message);
    res.status(500).json({ message: 'Error fetching applications' });
  }
});

// UPDATE status
router.put('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    await db.query('UPDATE hostel_applications SET application_status = ? WHERE id = ?', [status, id]);
    res.json({ message: `Status updated to ${status}` });
  } catch (err) {
    console.error('Error updating status:', err.message);
    res.status(500).json({ message: 'Error updating status' });
  }
});

// DELETE application
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await db.query('DELETE FROM hostel_applications WHERE id = ?', [id]);
    res.json({ message: 'Application deleted' });
  } catch (err) {
    console.error('Error deleting application:', err.message);
    res.status(500).json({ message: 'Error deleting application' });
  }
});

module.exports = router;
