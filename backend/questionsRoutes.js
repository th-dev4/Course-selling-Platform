import express from 'express';
import { initDb, query } from './db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || String(secret).trim() === '') {
      return res.status(500).json({ error: 'Server configuration error' });
    }
    req.user = jwt.verify(token, secret);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireInstructorOrAdmin(req, res, next) {
  const role = req.user?.role;
  if (role !== 'admin' && role !== 'instructor') {
    return res.status(403).json({ error: 'Forbidden: Instructor or Admin access required' });
  }
  next();
}

// ----------------------------------------------------------------------
// SHARED ANSWER ROUTE
// ----------------------------------------------------------------------

// Get Single Question (Fix for 404 error)
router.get('/questions/:questionId', authMiddleware, async (req, res) => {
  await initDb();
  const questionId = Number(req.params.questionId);
  try {
    const sql = `
      SELECT q.*, a.answer 
      FROM lesson_questions q 
      LEFT JOIN lesson_answers a ON q.id = a.question_id 
      WHERE q.id = ?
    `;
    const rows = await query(sql, [questionId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Get question error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update Question (Student Only)
router.put('/questions/:questionId', authMiddleware, async (req, res) => {
  await initDb();
  const questionId = Number(req.params.questionId);
  const { question } = req.body;

  if (!question || !question.trim()) return res.status(400).json({ error: 'Question text is required' });

  try {
    const exists = await query(
      'SELECT student_id FROM lesson_questions WHERE id = ?',
      [questionId]
    );

    if (exists.length === 0) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (exists[0].student_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only edit your own questions' });
    }

    await query(
      'UPDATE lesson_questions SET question = ? WHERE id = ?',
      [question.trim(), questionId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Update question error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete Question (Student Owner or Admin)
router.delete('/questions/:questionId', authMiddleware, async (req, res) => {
  await initDb();
  const questionId = Number(req.params.questionId);

  try {
    const rows = await query('SELECT student_id FROM lesson_questions WHERE id = ?', [questionId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Question not found' });

    const question = rows[0];

    if (req.user.role !== 'admin' && question.student_id !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied' });
    }

    await query('DELETE FROM lesson_questions WHERE id = ?', [questionId]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete question error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update Answer (Instructor/Admin Owner)
router.put('/questions/:questionId/answer', authMiddleware, requireInstructorOrAdmin, async (req, res) => {
  await initDb();
  const questionId = Number(req.params.questionId);
  const { answer } = req.body;

  if (!answer || !answer.trim()) return res.status(400).json({ error: 'Answer text is required' });

  try {
    // Check ownership
    const rows = await query('SELECT instructor_id FROM lesson_answers WHERE question_id = ?', [questionId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Answer not found' });

    const ans = rows[0];
    if (req.user.role !== 'admin' && ans.instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own answers' });
    }

    await query('UPDATE lesson_answers SET answer = ? WHERE question_id = ?', [answer.trim(), questionId]);
    res.json({ success: true });
  } catch (err) {
    console.error('Update answer error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete Answer (Instructor/Admin Owner)
router.delete('/questions/:questionId/answer', authMiddleware, requireInstructorOrAdmin, async (req, res) => {
  await initDb();
  const questionId = Number(req.params.questionId);

  try {
    const rows = await query('SELECT instructor_id FROM lesson_answers WHERE question_id = ?', [questionId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Answer not found' });

    const ans = rows[0];
    if (req.user.role !== 'admin' && ans.instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own answers' });
    }

    // Delete answer
    await query('DELETE FROM lesson_answers WHERE question_id = ?', [questionId]);

    // Set question status back to pending
    await query("UPDATE lesson_questions SET status = 'pending' WHERE id = ?", [questionId]);

    res.json({ success: true });
  } catch (err) {
    console.error('Delete answer error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/questions/:questionId/answer', authMiddleware, requireInstructorOrAdmin, async (req, res) => {
  await initDb();
  const questionId = Number(req.params.questionId);
  const { answer } = req.body;

  if (!answer || !answer.trim()) return res.status(400).json({ error: 'Answer is required' });

  try {
    // Verify access rights
    // Admin can answer ANY. Instructor can answer ONLY their own.

    if (req.user.role === 'instructor') {
      const check = await query(
        'SELECT instructor_id FROM lesson_questions WHERE id = ?',
        [questionId]
      );
      if (check.length === 0) return res.status(404).json({ error: 'Question not found' });

      if (check[0].instructor_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only answer questions for your own courses' });
      }
    }

    // Insert answer
    await query(
      'INSERT INTO lesson_answers (question_id, instructor_id, answer) VALUES (?, ?, ?)',
      [questionId, req.user.id, answer.trim()]
    );

    // Update status
    await query(
      'UPDATE lesson_questions SET status = ? WHERE id = ?',
      ['answered', questionId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Answer question error', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'This question already has an answer' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
