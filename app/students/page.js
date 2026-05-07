import { query } from '@/lib/db';
import StudentList from '@/components/StudentList';

async function getStudents() {
  const result = await query(`
    SELECT s.*, 
           STRING_AGG(c.name, ', ') as class_names
    FROM students s
    LEFT JOIN enrollment e ON s.id = e.student_id AND e.is_active = true
    LEFT JOIN classes c ON e.class_id = c.id
    WHERE s.is_active = true
    GROUP BY s.id
    ORDER BY s.last_name, s.first_name
  `);
  return result.rows;
}

export default async function StudentsPage() {
  const students = await getStudents();
  
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h1>Students</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <a href="/students/new" className="btn-primary" style={{ textDecoration: 'none' }}>+ Add Student</a>
          <a href="/attendance/mark" className="btn-secondary" style={{ textDecoration: 'none' }}>📋 Mark Attendance</a>
        </div>
      </div>
      
      <StudentList students={students} />
    </div>
  );
}