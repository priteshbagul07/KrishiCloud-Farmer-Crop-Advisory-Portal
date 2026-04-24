// Name: Pritesh Bagul (123B1D038)
const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { uploadToS3, getPresignedUrl } = require('../config/s3');
const upload = require('../middleware/uploadMiddleware');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

// POST /api/issues — Farmer posts a new crop issue
router.post('/', authMiddleware, requireRole('farmer'), upload.single('photo'), async (req, res) => {
  const { title, description, crop_type, language } = req.body;

  if (!title || !description || !crop_type) {
    return res.status(400).json({ message: 'Title, description, and crop type are required.' });
  }

  try {
    let photo_url = null;

    if (req.file) {
      photo_url = await uploadToS3(req.file.buffer, req.file.originalname, req.file.mimetype);
    }

    const [result] = await pool.query(
      `INSERT INTO crop_issues (farmer_id, title, description, crop_type, photo_url, language)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description, crop_type, photo_url, language || 'en']
    );

    res.status(201).json({ message: 'Issue posted successfully.', issueId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/issues — Get all issues (expert/admin) or own issues (farmer)
router.get('/', authMiddleware, async (req, res) => {
  try {
    let rows;

    if (req.user.role === 'farmer') {
      [rows] = await pool.query(
        `SELECT ci.*, u.name as farmer_name,
          (SELECT COUNT(*) FROM advisory_replies ar WHERE ar.issue_id = ci.id) as reply_count
         FROM crop_issues ci JOIN users u ON ci.farmer_id = u.id
         WHERE ci.farmer_id = ? ORDER BY ci.created_at DESC`,
        [req.user.id]
      );
    } else {
      [rows] = await pool.query(
        `SELECT ci.*, u.name as farmer_name,
          (SELECT COUNT(*) FROM advisory_replies ar WHERE ar.issue_id = ci.id) as reply_count
         FROM crop_issues ci JOIN users u ON ci.farmer_id = u.id
         ORDER BY ci.created_at DESC`
      );
    }

    // Generate presigned URLs for photos
    for (let issue of rows) {
      if (issue.photo_url) {
        issue.photo_signed_url = await getPresignedUrl(issue.photo_url);
      }
    }

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/issues/:id — Get single issue with replies
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [issues] = await pool.query(
      `SELECT ci.*, u.name as farmer_name, u.phone as farmer_phone
       FROM crop_issues ci JOIN users u ON ci.farmer_id = u.id
       WHERE ci.id = ?`,
      [req.params.id]
    );

    if (issues.length === 0) return res.status(404).json({ message: 'Issue not found.' });

    const issue = issues[0];

    if (issue.photo_url) {
      issue.photo_signed_url = await getPresignedUrl(issue.photo_url);
    }

    const [replies] = await pool.query(
      `SELECT ar.*, u.name as expert_name
       FROM advisory_replies ar JOIN users u ON ar.expert_id = u.id
       WHERE ar.issue_id = ? ORDER BY ar.created_at ASC`,
      [req.params.id]
    );

    res.json({ ...issue, replies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/issues/:id/status — Admin/Expert can mark resolved
router.patch('/:id/status', authMiddleware, requireRole('expert', 'admin'), async (req, res) => {
  const { status } = req.body;
  if (!['open', 'resolved'].includes(status)) {
    return res.status(400).json({ message: 'Status must be open or resolved.' });
  }
  try {
    await pool.query('UPDATE crop_issues SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
