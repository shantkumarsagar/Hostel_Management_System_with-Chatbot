const express = require('express');
const router = express.Router();
const db = require('../db/connection');

// Get summary stats
router.get('/dashboard/stats', async (req, res) => {
  try {
    const conn = await db.getConnection();

    const [students] = await conn.query("SELECT COUNT(*) AS total FROM users WHERE role='student'");
    const [hostels] = await conn.query("SELECT COUNT(*) AS total FROM hostels");
    const [rooms] = await conn.query("SELECT COUNT(*) AS total FROM rooms");
    const [pendingApps] = await conn.query("SELECT COUNT(*) AS total FROM hostel_applications WHERE application_status='pending'");
    const [unresolvedComplaints] = await conn.query("SELECT COUNT(*) AS total FROM complaints WHERE status IN ('pending', 'in progress')");
    const [feesPaid] = await conn.query("SELECT COUNT(*) AS total FROM student_fees WHERE status='paid'");
    const [feesUnpaid] = await conn.query("SELECT COUNT(*) AS total FROM student_fees WHERE status='unpaid'");

    conn.release();

    res.json({
      totalStudents: students[0].total,
      totalHostels: hostels[0].total,
      totalRooms: rooms[0].total,
      pendingApplications: pendingApps[0].total,
      unresolvedComplaints: unresolvedComplaints[0].total,
      feesPaid: feesPaid[0].total,
      feesUnpaid: feesUnpaid[0].total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
});

// Get recent hostel applications (limit 10)
router.get('/hostel_applications/recent', async (req, res) => {
  try {
    const conn = await db.getConnection();

    const [applications] = await conn.query(`
      SELECT ha.id, ha.name, h.name AS hostel_name, r.room_number, ha.application_status
      FROM hostel_applications ha
      LEFT JOIN hostels h ON ha.hostel_id = h.id
      LEFT JOIN rooms r ON ha.room_id = r.id
      ORDER BY ha.application_date DESC
      LIMIT 10
    `);

    conn.release();

    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch recent applications' });
  }
});

// Update application status
router.put('/hostel_applications/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const conn = await db.getConnection();

    const [result] = await conn.query("UPDATE hostel_applications SET application_status = ? WHERE id = ?", [status, id]);

    conn.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ message: 'Application status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update application status' });
  }
});

// Get recent complaints (limit 10)
router.get('/complaints/recent', async (req, res) => {
  try {
    const conn = await db.getConnection();

    const [complaints] = await conn.query(`
      SELECT id, subject, status, raised_on
      FROM complaints
      ORDER BY raised_on DESC
      LIMIT 10
    `);

    conn.release();

    res.json(complaints);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch recent complaints' });
  }
});

// Update complaint status
router.put('/complaints/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'in progress', 'resolved', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const conn = await db.getConnection();

    const [result] = await conn.query("UPDATE complaints SET status = ? WHERE id = ?", [status, id]);

    conn.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json({ message: 'Complaint status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update complaint status' });
  }
});

module.exports = router;
