import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await query(`
      SELECT c.*, 
             CONCAT(t.first_name, ' ', t.last_name) as teacher_name,
             COUNT(DISTINCT e.student_id) as student_count
      FROM classes c
      LEFT JOIN teachers t ON c.class_teacher_id = t.id
      LEFT JOIN enrollment e ON c.id = e.class_id AND e.is_active = true
      WHERE c.is_active = true
      GROUP BY c.id, t.first_name, t.last_name
      ORDER BY c.name
    `);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching classes:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}