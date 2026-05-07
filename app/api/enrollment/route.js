import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// POST - Enroll student in class
export async function POST(request) {
  try {
    const { student_id, class_id, academic_year } = await request.json();
    
    // Check if already enrolled
    const existing = await query(
      'SELECT id FROM enrollment WHERE student_id = $1 AND class_id = $2 AND academic_year = $3 AND is_active = true',
      [student_id, class_id, academic_year]
    );
    
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'Student already enrolled in this class' }, { status: 409 });
    }
    
    const result = await query(`
      INSERT INTO enrollment (student_id, class_id, academic_year, is_active)
      VALUES ($1, $2, $3, true)
      RETURNING *
    `, [student_id, class_id, academic_year]);
    
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Enrollment error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// GET - Get enrollment for a student
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get('studentId');
  
  try {
    const result = await query(`
      SELECT e.*, c.name as class_name, c.academic_level
      FROM enrollment e
      JOIN classes c ON e.class_id = c.id
      WHERE e.student_id = $1 AND e.is_active = true
    `, [studentId]);
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}