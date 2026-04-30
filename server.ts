import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('database.sqlite');
const JWT_SECRET = process.env.JWT_SECRET || 'gradix_secret_key_123';

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS batch (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    plain_password TEXT,
    role TEXT CHECK(role IN ('staff', 'student')) NOT NULL,
    full_name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    dept_id INTEGER NOT NULL,
    batch_id INTEGER NOT NULL,
    roll_no TEXT UNIQUE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (dept_id) REFERENCES departments(id),
    FOREIGN KEY (batch_id) REFERENCES batch(id)
  );

  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    code TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT CHECK(status IN ('present', 'absent', 'half-day')) NOT NULL,
    semester INTEGER NOT NULL,
    subject TEXT NOT NULL,
    subject_code TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    subject_code TEXT,
    semester INTEGER NOT NULL,
    internal1 TEXT NOT NULL,
    internal2 TEXT NOT NULL,
    uni_internal TEXT NOT NULL,
    uni_external TEXT NOT NULL,
    FOREIGN KEY (student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS fees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    paid_amount INTEGER NOT NULL DEFAULT 0,
    status TEXT CHECK(status IN ('pending', 'successful')) NOT NULL DEFAULT 'pending',
    year INTEGER NOT NULL,
    FOREIGN KEY (student_id) REFERENCES students(id)
  );
`);

// Migrations for existing tables
const migrate = () => {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];
  const tableNames = tables.map(t => t.name);
  console.log('Existing tables:', tableNames);

  if (tableNames.includes('users')) {
    console.log('Migrating users table...');
    const columns = db.prepare("PRAGMA table_info(users)").all() as { name: string }[];
    const columnNames = columns.map(c => c.name);
    console.log('Current users columns:', columnNames);
    if (!columnNames.includes('plain_password')) {
      console.log('Adding plain_password column to users');
      db.exec("ALTER TABLE users ADD COLUMN plain_password TEXT");
    }
  }

  if (tableNames.includes('subjects')) {
    console.log('Migrating subjects table...');
    const columns = db.prepare("PRAGMA table_info(subjects)").all() as { name: string }[];
    const columnNames = columns.map(c => c.name);
    if (!columnNames.includes('code')) {
      console.log('Adding code column to subjects');
      db.exec("ALTER TABLE subjects ADD COLUMN code TEXT");
    }
  }

  if (tableNames.includes('attendance')) {
    console.log('Migrating attendance table...');
    const columns = db.prepare("PRAGMA table_info(attendance)").all() as { name: string }[];
    const columnNames = columns.map(c => c.name);
    if (!columnNames.includes('semester')) {
      console.log('Adding semester column to attendance');
      db.exec("ALTER TABLE attendance ADD COLUMN semester INTEGER NOT NULL DEFAULT 1");
    }
    if (!columnNames.includes('subject')) {
      console.log('Adding subject column to attendance');
      db.exec("ALTER TABLE attendance ADD COLUMN subject TEXT NOT NULL DEFAULT 'General'");
    }
    if (!columnNames.includes('subject_code')) {
      console.log('Adding subject_code column to attendance');
      db.exec("ALTER TABLE attendance ADD COLUMN subject_code TEXT");
    }
    // Add unique index for upsert
    db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_attendance_unique ON attendance (student_id, date, semester, subject)");

    // Migration for 'half-day' status
    const attendanceSchema = db.prepare("SELECT sql FROM sqlite_master WHERE name='attendance'").get() as { sql: string };
    if (attendanceSchema && !attendanceSchema.sql.includes('half-day')) {
      console.log('Migrating attendance table to allow half-day status...');
      db.transaction(() => {
        db.exec("ALTER TABLE attendance RENAME TO attendance_old");
        db.exec(`
          CREATE TABLE attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            status TEXT CHECK(status IN ('present', 'absent', 'half-day')) NOT NULL,
            semester INTEGER NOT NULL,
            subject TEXT NOT NULL,
            subject_code TEXT,
            FOREIGN KEY (student_id) REFERENCES students(id)
          )
        `);
        db.exec("INSERT INTO attendance (id, student_id, date, status, semester, subject, subject_code) SELECT id, student_id, date, status, semester, subject, subject_code FROM attendance_old");
        db.exec("DROP TABLE attendance_old");
        db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_attendance_unique ON attendance (student_id, date, semester, subject)");
      })();
    }
  }

  if (tableNames.includes('marks')) {
    const columns = db.prepare("PRAGMA table_info(marks)").all() as { name: string, notnull: number }[];
    const columnNames = columns.map(c => c.name);
    console.log('Current marks columns:', columnNames);
    
    // If 'score' exists and is NOT NULL, it will cause issues with our new schema
    if (columnNames.includes('score')) {
      try {
        console.log('Attempting to drop obsolete score column');
        db.exec("ALTER TABLE marks DROP COLUMN score");
      } catch (e) {
        console.log('Could not drop score column, likely unsupported SQLite version. Recreating table to fix schema.');
        // Recreate the table if we can't drop the column
        db.transaction(() => {
          const timestamp = Date.now();
          db.exec(`ALTER TABLE marks RENAME TO marks_old_${timestamp}`);
          db.exec(`
            CREATE TABLE marks (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              student_id INTEGER NOT NULL,
              subject TEXT NOT NULL,
              subject_code TEXT,
              semester INTEGER NOT NULL,
              internal1 INTEGER NOT NULL,
              internal2 INTEGER NOT NULL,
              uni_internal INTEGER NOT NULL,
              uni_external INTEGER NOT NULL,
              FOREIGN KEY (student_id) REFERENCES students(id)
            )
          `);
        })();
        return; // New table has all columns
      }
    }

    if (!columnNames.includes('semester')) {
      console.log('Adding semester column to marks');
      db.exec("ALTER TABLE marks ADD COLUMN semester INTEGER NOT NULL DEFAULT 1");
    }
    if (!columnNames.includes('internal1')) {
      console.log('Adding internal1 column to marks');
      db.exec("ALTER TABLE marks ADD COLUMN internal1 INTEGER NOT NULL DEFAULT 0");
    }
    if (!columnNames.includes('internal2')) {
      console.log('Adding internal2 column to marks');
      db.exec("ALTER TABLE marks ADD COLUMN internal2 INTEGER NOT NULL DEFAULT 0");
    }
    if (!columnNames.includes('uni_internal')) {
      console.log('Adding uni_internal column to marks');
      db.exec("ALTER TABLE marks ADD COLUMN uni_internal INTEGER NOT NULL DEFAULT 0");
    }
    if (!columnNames.includes('uni_external')) {
      console.log('Adding uni_external column to marks');
      db.exec("ALTER TABLE marks ADD COLUMN uni_external INTEGER NOT NULL DEFAULT 0");
    }
    if (!columnNames.includes('subject_code')) {
      console.log('Adding subject_code column to marks');
      db.exec("ALTER TABLE marks ADD COLUMN subject_code TEXT");
    }
  }

  if (tableNames.includes('fees')) {
    const columns = db.prepare("PRAGMA table_info(fees)").all() as { name: string }[];
    const columnNames = columns.map(c => c.name);
    if (!columnNames.includes('year')) {
      console.log('Migrating fees table...');
      if (columnNames.includes('semester')) {
        try {
          db.exec("ALTER TABLE fees RENAME COLUMN semester TO year");
        } catch (e) {
          db.exec("ALTER TABLE fees ADD COLUMN year INTEGER NOT NULL DEFAULT 1");
          db.exec("UPDATE fees SET year = semester");
        }
      } else {
        db.exec("ALTER TABLE fees ADD COLUMN year INTEGER NOT NULL DEFAULT 1");
      }
    }
  }
};
try {
  migrate();
  console.log('Database migration completed successfully');
} catch (e) {
  console.error('Database migration failed:', e);
}

// Seed Admin if not exists
const adminExists = db.prepare('SELECT * FROM users WHERE username = ?').get('admin');
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, password, plain_password, role, full_name) VALUES (?, ?, ?, ?, ?)').run('admin', hashedPassword, 'admin123', 'staff', 'System Administrator');
}

async function startServer() {
  console.log('Starting server...');
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // API Routes
  app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, full_name: user.full_name } });
  });

  // Subjects
  app.get('/api/subjects', authenticateToken, (req: any, res: any) => {
    const subjects = db.prepare('SELECT * FROM subjects ORDER BY name ASC').all();
    res.json(subjects);
  });

  app.post('/api/subjects', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { name, code } = req.body;
    try {
      db.prepare('INSERT INTO subjects (name, code) VALUES (?, ?)').run(name, code);
      res.sendStatus(201);
    } catch (e) {
      res.status(400).json({ error: 'Subject or Code already exists' });
    }
  });

  app.delete('/api/subjects/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { id } = req.params;
    try {
      db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
      res.sendStatus(200);
    } catch (e) {
      res.status(500).json({ error: 'Failed to delete subject' });
    }
  });

  // Departments
  app.get('/api/departments', authenticateToken, (req: any, res: any) => {
    const depts = db.prepare('SELECT * FROM departments ORDER BY name ASC').all();
    res.json(depts);
  });

  app.post('/api/departments', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { name } = req.body;
    try {
      db.prepare('INSERT INTO departments (name) VALUES (?)').run(name);
      res.sendStatus(201);
    } catch (e) {
      res.status(400).json({ error: 'Department already exists' });
    }
  });

  app.delete('/api/departments/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { id } = req.params;
    try {
      // Check if department is in use
      const inUse = db.prepare('SELECT id FROM students WHERE dept_id = ?').get(id);
      if (inUse) return res.status(400).json({ error: 'Department is in use by students' });
      
      db.prepare('DELETE FROM departments WHERE id = ?').run(id);
      res.sendStatus(200);
    } catch (e) {
      res.status(500).json({ error: 'Failed to delete department' });
    }
  });

  // Batch
  app.get('/api/batch', authenticateToken, (req: any, res: any) => {
    const batch = db.prepare('SELECT * FROM batch ORDER BY name ASC').all();
    res.json(batch);
  });

  app.post('/api/batch', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { name } = req.body;
    try {
      db.prepare('INSERT INTO batch (name) VALUES (?)').run(name);
      res.sendStatus(201);
    } catch (e) {
      res.status(400).json({ error: 'Batch already exists' });
    }
  });

  app.delete('/api/batch/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { id } = req.params;
    try {
      // Check if batch is in use
      const inUse = db.prepare('SELECT id FROM students WHERE batch_id = ?').get(id);
      if (inUse) return res.status(400).json({ error: 'Batch is in use by students' });

      db.prepare('DELETE FROM batch WHERE id = ?').run(id);
      res.sendStatus(200);
    } catch (e) {
      res.status(500).json({ error: 'Failed to delete batch' });
    }
  });

  // Students
  app.get('/api/students', authenticateToken, (req: any, res: any) => {
    const students = db.prepare(`
      SELECT s.*, u.username, u.full_name, u.plain_password, d.name as dept_name, b.name as batch_name 
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN departments d ON s.dept_id = d.id
      JOIN batch b ON s.batch_id = b.id
      ORDER BY u.full_name ASC
    `).all();
    res.json(students);
  });

  app.post('/api/students', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { password, full_name, dept_id, batch_id, roll_no } = req.body;
    console.log('Creating student:', { full_name, roll_no, dept_id, batch_id });
    
    // For students, username is only their register number (roll_no)
    const username = roll_no;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const transaction = db.transaction(() => {
        const userResult = db.prepare('INSERT INTO users (username, password, plain_password, role, full_name) VALUES (?, ?, ?, ?, ?)').run(username, hashedPassword, password, 'student', full_name);
        db.prepare('INSERT INTO students (user_id, dept_id, batch_id, roll_no) VALUES (?, ?, ?, ?)').run(userResult.lastInsertRowid, Number(dept_id), Number(batch_id), roll_no);
      });
      transaction();
      console.log('Student created successfully');
      res.sendStatus(201);
    } catch (e: any) {
      console.error('Create Student Error:', e);
      res.status(400).json({ error: e.message || 'Roll No already exists' });
    }
  });

  app.put('/api/students/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { full_name, dept_id, batch_id, roll_no } = req.body;
    const studentId = req.params.id;
    try {
      const student: any = db.prepare('SELECT user_id FROM students WHERE id = ?').get(studentId);
      if (!student) return res.sendStatus(404);
      
      const transaction = db.transaction(() => {
        db.prepare('UPDATE users SET full_name = ? WHERE id = ?').run(full_name, student.user_id);
        db.prepare('UPDATE students SET dept_id = ?, batch_id = ?, roll_no = ? WHERE id = ?').run(dept_id, batch_id, roll_no, studentId);
      });
      transaction();
      res.sendStatus(200);
    } catch (e) {
      res.status(400).json({ error: 'Update failed' });
    }
  });

  app.post('/api/students/:id/change-password', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { password } = req.body;
    const studentId = req.params.id;
    try {
      const student: any = db.prepare('SELECT user_id FROM students WHERE id = ?').get(studentId);
      if (!student) return res.sendStatus(404);
      
      const hashedPassword = bcrypt.hashSync(password, 10);
      db.prepare('UPDATE users SET password = ?, plain_password = ? WHERE id = ?').run(hashedPassword, password, student.user_id);
      res.sendStatus(200);
    } catch (e) {
      res.status(400).json({ error: 'Password update failed' });
    }
  });

  app.delete('/api/students/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const studentId = req.params.id;
    try {
      const student: any = db.prepare('SELECT user_id FROM students WHERE id = ?').get(studentId);
      if (!student) return res.sendStatus(404);

      const transaction = db.transaction(() => {
        // Delete related records first
        db.prepare('DELETE FROM attendance WHERE student_id = ?').run(studentId);
        db.prepare('DELETE FROM marks WHERE student_id = ?').run(studentId);
        db.prepare('DELETE FROM fees WHERE student_id = ?').run(studentId);
        // Delete student and user
        db.prepare('DELETE FROM students WHERE id = ?').run(studentId);
        db.prepare('DELETE FROM users WHERE id = ?').run(student.user_id);
      });
      transaction();
      res.sendStatus(200);
    } catch (e) {
      console.error('Delete Student Error:', e);
      res.status(500).json({ error: 'Failed to delete student' });
    }
  });

  // Attendance
  app.post('/api/attendance', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const { records, date, semester, subject, subject_code } = req.body; // records: [{student_id, status}]
    
    if (!records || records.length === 0) {
      return res.status(400).json({ error: 'No records provided' });
    }

    const insert = db.prepare('INSERT OR REPLACE INTO attendance (student_id, date, status, semester, subject, subject_code) VALUES (?, ?, ?, ?, ?, ?)');
    const transaction = db.transaction((recs: any) => {
      for (const rec of recs) insert.run(rec.student_id, date, rec.status, semester, subject || 'General', subject_code);
    });
    transaction(records);
    res.sendStatus(201);
  });

  app.get('/api/attendance/report', authenticateToken, (req: any, res: any) => {
    const { student_id, semester } = req.query;
    let query = `
      SELECT a.*, u.full_name, s.roll_no 
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
    `;
    const params = [];
    const conditions = [];
    if (student_id) {
      conditions.push('a.student_id = ?');
      params.push(student_id);
    }
    if (semester) {
      conditions.push('a.semester = ?');
      params.push(semester);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY u.full_name ASC, a.date DESC';
    const report = db.prepare(query).all(...params);
    res.json(report);
  });

  app.get('/api/attendance/stats', authenticateToken, (req: any, res: any) => {
    const { student_id, semester } = req.query;
    
    let query = `
      SELECT 
        s.id as student_id,
        u.full_name,
        s.roll_no,
        d.name as dept_name,
        ? as semester,
        COALESCE(COUNT(a.id), 0) as total_days,
        COALESCE(SUM(CASE WHEN a.status = 'present' THEN 1 WHEN a.status = 'half-day' THEN 0.5 ELSE 0 END), 0) as present_days
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN departments d ON s.dept_id = d.id
      LEFT JOIN attendance a ON s.id = a.student_id AND a.semester = ?
    `;
    const params: any[] = [semester || 1, semester || 1];
    const conditions = [];

    if (req.user.role === 'student') {
      conditions.push('s.user_id = ?');
      params.push(req.user.id);
    } else if (student_id) {
      conditions.push('s.id = ?');
      params.push(student_id);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY s.id ORDER BY u.full_name ASC';
    const stats = db.prepare(query).all(...params);
    res.json(stats);
  });

  // Marks
  app.post('/api/marks', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    try {
      const { student_id, subject, subject_code, semester, internal1, internal2, uni_internal, uni_external } = req.body;
      
      // Check if record exists for this student, subject and semester
      const existing = db.prepare('SELECT id FROM marks WHERE student_id = ? AND subject = ? AND semester = ?').get(student_id, subject, semester) as { id: number } | undefined;
      
      if (existing) {
        db.prepare('UPDATE marks SET internal1 = ?, internal2 = ?, uni_internal = ?, uni_external = ?, subject_code = ? WHERE id = ?')
          .run(internal1, internal2, uni_internal, uni_external, subject_code, existing.id);
        res.sendStatus(200);
      } else {
        db.prepare('INSERT INTO marks (student_id, subject, subject_code, semester, internal1, internal2, uni_internal, uni_external) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .run(student_id, subject, subject_code, semester, internal1, internal2, uni_internal, uni_external);
        res.sendStatus(201);
      }
    } catch (err: any) {
      console.error('Marks Save Error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/marks/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    try {
      const { id } = req.params;
      const { student_id, subject, subject_code, semester, internal1, internal2, uni_internal, uni_external } = req.body;
      db.prepare('UPDATE marks SET student_id = ?, subject = ?, subject_code = ?, semester = ?, internal1 = ?, internal2 = ?, uni_internal = ?, uni_external = ? WHERE id = ?').run(student_id, subject, subject_code, semester, internal1, internal2, uni_internal, uni_external, id);
      res.sendStatus(200);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/marks/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM marks WHERE id = ?').run(id);
      res.sendStatus(200);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/marks', authenticateToken, (req: any, res: any) => {
    try {
      const { student_id, semester } = req.query;
      let query = `
        SELECT m.*, u.full_name, s.roll_no, d.name as dept_name
        FROM marks m
        JOIN students s ON m.student_id = s.id
        JOIN users u ON s.user_id = u.id
        JOIN departments d ON s.dept_id = d.id
      `;
      const params: any[] = [];
      const conditions = [];

      if (req.user.role === 'student') {
        conditions.push('s.user_id = ?');
        params.push(req.user.id);
      } else if (student_id) {
        conditions.push('m.student_id = ?');
        params.push(student_id);
      }

      if (semester && semester !== 'all') {
        conditions.push('m.semester = ?');
        params.push(parseInt(semester as string));
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY u.full_name ASC, m.semester ASC';
      const marks = db.prepare(query).all(...params);
      res.json(marks);
    } catch (err: any) {
      console.error('Marks Fetch Error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // Fees
  app.get('/api/fees', authenticateToken, (req: any, res: any) => {
    const { student_id, year } = req.query;
    let query = `
      SELECT f.*, u.full_name, s.roll_no, d.name as dept_name
      FROM fees f
      JOIN students s ON f.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN departments d ON s.dept_id = d.id
    `;
    const params: any[] = [];
    const conditions = [];

    if (req.user.role === 'student') {
      conditions.push('s.user_id = ?');
      params.push(req.user.id);
    } else if (student_id) {
      conditions.push('f.student_id = ?');
      params.push(student_id);
    }

    if (year) {
      conditions.push('f.year = ?');
      params.push(parseInt(year as string));
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    const fees = db.prepare(query).all(...params);
    res.json(fees);
  });

  app.post('/api/fees', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    try {
      const { student_id, total_amount, paid_amount, year } = req.body;
      const status = paid_amount >= total_amount ? 'successful' : 'pending';
      db.prepare('INSERT INTO fees (student_id, total_amount, paid_amount, status, year) VALUES (?, ?, ?, ?, ?)').run(student_id, total_amount, paid_amount, status, year);
      res.sendStatus(201);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/fees/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    try {
      const { id } = req.params;
      const { paid_amount, total_amount, year, student_id } = req.body;
      
      const currentFee = db.prepare('SELECT * FROM fees WHERE id = ?').get(id) as any;
      if (!currentFee) return res.sendStatus(404);

      const newPaid = paid_amount !== undefined ? paid_amount : currentFee.paid_amount;
      const newTotal = total_amount !== undefined ? total_amount : currentFee.total_amount;
      const newYear = year !== undefined ? year : currentFee.year;
      const newStudentId = student_id !== undefined ? student_id : currentFee.student_id;

      const status = newPaid >= newTotal ? 'successful' : 'pending';
      
      db.prepare('UPDATE fees SET paid_amount = ?, total_amount = ?, year = ?, student_id = ?, status = ? WHERE id = ?')
        .run(newPaid, newTotal, newYear, newStudentId, status, id);
      
      res.sendStatus(200);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/fees/:id', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    try {
      const { id } = req.params;
      db.prepare('DELETE FROM fees WHERE id = ?').run(id);
      res.sendStatus(200);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Student specific info
  app.get('/api/me/student-info', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'student') return res.sendStatus(403);
    const info = db.prepare(`
      SELECT s.*, d.name as dept_name, b.name as batch_name
      FROM students s
      JOIN departments d ON s.dept_id = d.id
      JOIN batch b ON s.batch_id = b.id
      WHERE s.user_id = ?
    `).get(req.user.id);
    res.json(info);
  });

  // Global error handler to return JSON instead of HTML
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('Server Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal Server Error'
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.get('/api/debug/schema', authenticateToken, (req: any, res: any) => {
    if (req.user.role !== 'staff') return res.sendStatus(403);
    const usersInfo = db.prepare("PRAGMA table_info(users)").all();
    const studentsInfo = db.prepare("PRAGMA table_info(students)").all();
    res.json({ users: usersInfo, students: studentsInfo });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
