import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET attendance for a date/class
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const classId = searchParams.get('classId');
  
  if (!date || !classId) {
    return NextResponse.json({ error: 'Date and class ID required' }, { status: 400 });
  }
  
  try {
    // Get all students in the class
    const students = await query(`
      SELECT s.id, s.first_name, s.last_name, s.admission_number
      FROM students s
      JOIN enrollment e ON s.id = e.student_id
      WHERE e.class_id = $1 AND e.is_active = true AND s.is_active = true
      ORDER BY s.last_name
    `, [classId]);
    
    // Get existing attendance for this date
    const attendance = await query(`
      SELECT student_id, status, notes
      FROM attendance
      WHERE date = $1 AND class_id = $2
    `, [date, classId]);
    
    // Merge data
    const attendanceMap = new Map();
    attendance.rows.forEach(a => {
      attendanceMap.set(a.student_id, a);
    });
    
    const result = students.rows.map(student => ({
      ...student,
      status: attendanceMap.get(student.id)?.status || 'present',
      notes: attendanceMap.get(student.id)?.notes || ''
    }));
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST save attendance
export async function POST(request) {
  try {
    const body = await request.json();
    const { date, class_id, attendance, marked_by } = body;
    
    // Start transaction
    const pool = (await import('@/lib/db')).default;
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Delete existing attendance for this date/class
      await client.query(
        'DELETE FROM attendance WHERE date = $1 AND class_id = $2',
        [date, class_id]
      );
      
      // Insert new attendance records
      for (const record of attendance) {
        if (record.status) {
          await client.query(`
            INSERT INTO attendance (student_id, class_id, date, status, notes, marked_by)
            VALUES ($1, $2, $3, $4, $5, $6)
          `, [record.student_id, class_id, date, record.status, record.notes, marked_by]);
        }
      }
      
      await client.query('COMMIT');
      
      return NextResponse.json({ message: 'Attendance saved successfully' });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error saving attendance:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}