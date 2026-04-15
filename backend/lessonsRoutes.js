import express from 'express';
import { initDb, query } from './db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  
  if (!token) return res.status(401).json({ error: 'Unauthorized: Missing token' });
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || String(secret).trim() === '') {
      console.error('[AuthMiddleware] JWT_SECRET is missing');
      return res.status(500).json({ error: 'Server configuration error' });
    }
    req.user = jwt.verify(token, secret);
    next();
  } catch (err) {
    console.error('[AuthMiddleware] Token verification failed:', err.message);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
}

// ----------------------------------------------------------------------
// STUDENT ROUTES
// ----------------------------------------------------------------------

// Student: Post Question
router.post('/:lessonId/questions', authMiddleware, async (req, res) => {
  await initDb();
  const lessonId = Number(req.params.lessonId);
  const { question } = req.body;
  
  if (!question || !question.trim()) return res.status(400).json({ error: 'Question is required' });
  
  try {
    // 1. Identify course and instructor from lesson
    const rows = await query(
      `SELECT l.course_id, c.instructor_id 
       FROM lessons l 
       JOIN courses c ON l.course_id = c.id 
       WHERE l.id = ?`, 
      [lessonId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const { course_id, instructor_id } = rows[0];

    // 2. Save question
    const result = await query(
      'INSERT INTO lesson_questions (lesson_id, course_id, instructor_id, student_id, question) VALUES (?, ?, ?, ?, ?)',
      [lessonId, course_id, instructor_id, req.user.id, question.trim()]
    );
    
    res.json({ questionId: result.insertId });
  } catch (err) {
    console.error('Post question error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Student: Get Questions for a lesson
router.get('/:lessonId/questions', authMiddleware, async (req, res) => {
  await initDb();
  const lessonId = Number(req.params.lessonId);
  try {
    let sql = `
      SELECT q.id, q.question, q.status, q.created_at, u.name as student_name,
             a.answer, a.created_at as answered_at, i.name as instructor_name,
             q.student_id, a.instructor_id as answer_instructor_id
      FROM lesson_questions q
      JOIN users u ON q.student_id = u.id
      LEFT JOIN lesson_answers a ON q.id = a.question_id
      LEFT JOIN users i ON a.instructor_id = i.id
      WHERE q.lesson_id = ?
    `;
    
    const params = [lessonId];
    
    // For students, usually we only show their own pending questions + all answered questions.
    // Admin/Instructor see all.
    if (req.user.role !== 'admin' && req.user.role !== 'instructor') {
      sql += ` AND (q.status = 'answered' OR q.student_id = ?)`;
      params.push(req.user.id);
    }
    
    sql += ` ORDER BY q.created_at DESC`;

    const questions = await query(sql, params);
    res.json({ questions: questions || [] });
  } catch (err) {
    console.error('Get questions error', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper for similarity calculation (0-100)
function calculateSimilarity(s1, s2) {
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  if (longer.length === 0) return 100;
  
  const editDistance = (a, b) => {
    const costs = [];
    for (let i = 0; i <= a.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= b.length; j++) {
        if (i === 0) costs[j] = j;
        else if (j > 0) {
          let newValue = costs[j - 1];
          if (a.charAt(i - 1) !== b.charAt(j - 1))
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[b.length] = lastValue;
    }
    return costs[b.length];
  };

  const dist = editDistance(longer.toLowerCase(), shorter.toLowerCase());
  return Math.round(((longer.length - dist) / longer.length) * 100);
}

// Student: Check for duplicates (Deterministic)
router.get('/:lessonId/questions/similar', authMiddleware, async (req, res) => {
  await initDb();
  const lessonId = Number(req.params.lessonId);
  const { q } = req.query;
  
  if (!q || String(q).trim().length < 3) return res.json({ suggestions: [] });
  
  try {
    // Deterministic search using MATCH...AGAINST or LIKE
    // We want to return questions that are answered, to help the student.
    
    const sql = `
      SELECT q.id, q.question, a.answer,
             MATCH(q.question) AGAINST (? IN NATURAL LANGUAGE MODE) as relevance
      FROM lesson_questions q
      JOIN lesson_answers a ON q.id = a.question_id
      WHERE q.lesson_id = ? 
        AND q.status = 'answered'
        AND MATCH(q.question) AGAINST (? IN NATURAL LANGUAGE MODE)
      ORDER BY relevance DESC
      LIMIT 5
    `;
    
    const suggestions = await query(sql, [q, lessonId, q]);
    
    // Normalize result
    const mapped = suggestions.map(s => ({
      question_id: s.id,
      question: s.question,
      answer: s.answer,
      similarity_score: calculateSimilarity(s.question, String(q))
    }));

    res.json({ suggestions: mapped });
  } catch (err) {
    // Fallback if FULLTEXT not available or error
    try {
       const sqlLike = `
         SELECT q.id, q.question, a.answer
         FROM lesson_questions q
         JOIN lesson_answers a ON q.id = a.question_id
         WHERE q.lesson_id = ? 
           AND q.status = 'answered'
           AND q.question LIKE ?
         LIMIT 5
       `;
       const suggestions = await query(sqlLike, [lessonId, `%${q}%`]);
       const mapped = suggestions.map(s => ({
         question_id: s.id,
         question: s.question,
         answer: s.answer,
         similarity_score: calculateSimilarity(s.question, String(q))
       }));
       res.json({ suggestions: mapped });
    } catch (e) {
      console.error('Similar questions check error', e);
      res.status(500).json({ error: 'Server error' });
    }
  }
});

export default router;
