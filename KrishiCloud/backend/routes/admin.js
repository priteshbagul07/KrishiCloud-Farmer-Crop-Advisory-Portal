// Name: Pritesh Bagul (123B1D038)
const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

// GET /api/admin/users — List all users
router.get('/users', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, role, language, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/admin/users/:id — Delete a user
router.delete('/users/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/admin/stats — Dashboard stats
router.get('/stats', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const [[{ total_users }]] = await pool.query('SELECT COUNT(*) as total_users FROM users');
    const [[{ total_farmers }]] = await pool.query("SELECT COUNT(*) as total_farmers FROM users WHERE role='farmer'");
    const [[{ total_experts }]] = await pool.query("SELECT COUNT(*) as total_experts FROM users WHERE role='expert'");
    const [[{ total_issues }]] = await pool.query('SELECT COUNT(*) as total_issues FROM crop_issues');
    const [[{ open_issues }]] = await pool.query("SELECT COUNT(*) as open_issues FROM crop_issues WHERE status='open'");
    const [[{ resolved_issues }]] = await pool.query("SELECT COUNT(*) as resolved_issues FROM crop_issues WHERE status='resolved'");
    const [[{ total_replies }]] = await pool.query('SELECT COUNT(*) as total_replies FROM advisory_replies');

    res.json({
      total_users, total_farmers, total_experts,
      total_issues, open_issues, resolved_issues, total_replies,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/admin/notifications — View all notification logs
router.get('/notifications', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT nl.*, u.name, u.phone FROM notifications_log nl
       JOIN users u ON nl.user_id = u.id ORDER BY nl.sent_at DESC LIMIT 100`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
