import { initDb, query } from './backend/db.js';

async function check() {
  await initDb();
  const id = 5;
  console.log(`Checking question with ID ${id}...`);
  try {
    const rows = await query('SELECT id, student_id, question FROM lesson_questions WHERE id = ?', [id]);
    if (rows.length === 0) {
      console.log('Question not found.');
    } else {
      console.log('Question found:', rows[0]);
    }
  } catch (err) {
    console.error('Error:', err);
  }
  process.exit();
}

check();
