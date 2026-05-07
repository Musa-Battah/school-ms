import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET single student with full details
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    const result = await query(`
      SELECT s.*, 
             COALESCE(json_agg(DISTINCT jsonb_build_object(
               'class_id', c.id,
               'class_name', c.name,
               'academic_year', e.academic_year
             )) FILTER (WHERE c.id IS NOT NULL), '[]') as classes,
             COALESCE(json_agg(DISTINCT jsonb_build_object(
               'date', a.date,
               'status', a.status
             )) FILTER (WHERE a.id IS NOT NULL), '[]') as attendance
      FROM students s
      LEFT JOIN enrollment e ON s.id = e.student_id AND e.is_active = true
      LEFT JOIN classes c ON e.class_id = c.id
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE s.id = $1
      GROUP BY s.id
    `, [id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching student:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT update student
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      first_name, last_name, date_of_birth, gender,
      address, phone, email, parent_name, parent_phone,
      parent_email, is_active
    } = body;
    
    const result = await query(`
      UPDATE students 
      SET first_name = $1, last_name = $2, date_of_birth = $3,
          gender = $4, address = $5, phone = $6, email = $7,
          parent_name = $8, parent_phone = $9, parent_email = $10,
          is_active = $11
      WHERE id = $12
      RETURNING *
    `, [first_name, last_name, date_of_birth, gender, address,
        phone, email, parent_name, parent_phone, parent_email,
        is_active, id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating student:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE student
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    
    // Soft delete - just mark as inactive
    const result = await query(
      'UPDATE students SET is_active = false WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}