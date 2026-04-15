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

function requireInstructor(req, res, next) {
  if (req.user?.role !== 'instructor') {
    return res.status(403).json({ error: 'Forbidden: Instructor access required' });
  }
  next();
}

// ----------------------------------------------------------------------
// INSTRUCTOR ROUTES
// ----------------------------------------------------------------------

router.get('/questions', authMiddleware, requireInstructor, async (req, res) => {
  await initDb();
  try {
    // Return ONLY questions where instructor_id = logged-in instructor
    const sql = `
      SELECT q.id, q.question, q.status, q.created_at, 
             u.name as student_name, 
             c.title as course_title, 
             l.title as lesson_title
      FROM lesson_questions q
      JOIN users u ON q.student_id = u.id
      JOIN courses c ON q.course_id = c.id
      JOIN lessons l ON q.lesson_id = l.id
      WHERE q.instructor_id = ?
      ORDER BY q.created_at DESC
    `;
    
    const questions = await query(sql, [req.user.id]);
    res.json({ questions: questions || [] });
  } catch (err) {
    console.error('Get instructor questions error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
