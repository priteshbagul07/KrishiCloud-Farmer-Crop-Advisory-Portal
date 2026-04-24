// Name: Pritesh Bagul (123B1D038)
const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { sendSMS } = require('../config/sns');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');
const { TranslateClient, TranslateTextCommand } = require('@aws-sdk/client-translate');
require('dotenv').config();

const translateClient = new TranslateClient({
  region: process.env.AWS_REGION,
  ...(process.env.NODE_ENV === 'development' && {
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  }),
});

const translateText = async (text, targetLang) => {
  if (!targetLang || targetLang === 'en') return null;
  try {
    const command = new TranslateTextCommand({
      Text: text,
      SourceLanguageCode: 'en',
      TargetLanguageCode: targetLang,
    });
    const result = await translateClient.send(command);
    return result.TranslatedText;
  } catch (err) {
    console.error('Translate error:', err.message);
    return null;
  }
};

// POST /api/advisory/:issueId — Expert posts advisory reply
router.post('/:issueId', authMiddleware, requireRole('expert', 'admin'), async (req, res) => {
  const { reply_text } = req.body;
  const { issueId } = req.params;

  if (!reply_text) {
    return res.status(400).json({ message: 'Reply text is required.' });
  }

  try {
    // Get issue + farmer info
    const [issues] = await pool.query(
      `SELECT ci.*, u.phone as farmer_phone, u.language as farmer_language, u.name as farmer_name
       FROM crop_issues ci JOIN users u ON ci.farmer_id = u.id WHERE ci.id = ?`,
      [issueId]
    );

    if (issues.length === 0) return res.status(404).json({ message: 'Issue not found.' });
    const issue = issues[0];

    // Translate reply to farmer's language
    const translated_text = await translateText(reply_text, issue.farmer_language);

    // Save reply
    const [result] = await pool.query(
      `INSERT INTO advisory_replies (issue_id, expert_id, reply_text, translated_text)
       VALUES (?, ?, ?, ?)`,
      [issueId, req.user.id, reply_text, translated_text]
    );

    // Send SMS to farmer via SNS
    const smsMessage = `KrishiCloud: Expert has replied to your crop issue "${issue.title}". Login to view the advice.`;
    if (issue.farmer_phone) {
      await sendSMS(`+91${issue.farmer_phone}`, smsMessage);
    }

    // Log notification
    await pool.query(
      `INSERT INTO notifications_log (user_id, message, channel, status)
       VALUES (?, ?, 'sms', 'sent')`,
      [issue.farmer_id, smsMessage]
    );

    res.status(201).json({
      message: 'Advisory reply posted. Farmer notified via SMS.',
      replyId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/advisory/:issueId — Get all replies for an issue
router.get('/:issueId', authMiddleware, async (req, res) => {
  try {
    const [replies] = await pool.query(
      `SELECT ar.*, u.name as expert_name
       FROM advisory_replies ar JOIN users u ON ar.expert_id = u.id
       WHERE ar.issue_id = ? ORDER BY ar.created_at ASC`,
      [req.params.issueId]
    );
    res.json(replies);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
