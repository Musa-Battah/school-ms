import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET all students
export async function GET() {
  try {
    const result = await query(`
      SELECT s.*, 
             COALESCE(json_agg(DISTINCT c.name) FILTER (WHERE c.name IS NOT NULL), '[]') as classes
      FROM students s
      LEFT JOIN enrollment e ON s.id = e.student_id AND e.is_active = true
      LEFT JOIN classes c ON e.class_id = c.id
      WHERE s.is_active = true
      GROUP BY s.id
      ORDER BY s.last_name, s.first_name
    `);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST new student
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      admission_number, first_name, last_name, date_of_birth,
      gender, address, phone, email, parent_name, parent_phone,
      parent_email, enrollment_date
    } = body;
    
    // Validation
    if (!admission_number || !first_name || !last_name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // Check if admission number exists
    const existing = await query('SELECT id FROM students WHERE admission_number = $1', [admission_number]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'Admission number already exists' }, { status: 409 });
    }
    
    const result = await query(`
      INSERT INTO students (
        admission_number, first_name, last_name, date_of_birth,
        gender, address, phone, email, parent_name, parent_phone,
        parent_email, enrollment_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [admission_number, first_name, last_name, date_of_birth,
        gender, address, phone, email, parent_name, parent_phone,
        parent_email, enrollment_date || new Date().toISOString().split('T')[0]]);
    
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Error creating student:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}