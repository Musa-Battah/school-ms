import { query } from '@/lib/db';
import Link from 'next/link';

async function getDashboardStats() {
  const studentsCount = await query('SELECT COUNT(*) FROM students WHERE is_active = true');
  const teachersCount = await query('SELECT COUNT(*) FROM teachers WHERE is_active = true');
  const classesCount = await query('SELECT COUNT(*) FROM classes WHERE is_active = true');
  
  const today = new Date().toISOString().split('T')[0];
  const presentToday = await query(
    'SELECT COUNT(*) FROM attendance WHERE date = $1 AND status = $2',
    [today, 'present']
  );
  
  const recentStudents = await query(`
    SELECT first_name, last_name, admission_number, enrollment_date
    FROM students
    WHERE is_active = true
    ORDER BY created_at DESC
    LIMIT 5
  `);
  
  const classesWithStudents = await query(`
    SELECT c.name, COUNT(DISTINCT e.student_id) as student_count
    FROM classes c
    LEFT JOIN enrollment e ON c.id = e.class_id AND e.is_active = true
    WHERE c.is_active = true
    GROUP BY c.id, c.name
    ORDER BY c.name
  `);
  
  return {
    totalStudents: parseInt(studentsCount.rows[0].count),
    totalTeachers: parseInt(teachersCount.rows[0].count),
    totalClasses: parseInt(classesCount.rows[0].count),
    presentToday: parseInt(presentToday.rows[0].count) || 0,
    recentStudents: recentStudents.rows,
    classesWithStudents: classesWithStudents.rows
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-NG');
  };
  
  return (
    <div>
      <h1>School Management Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Students</h3>
          <div className="stat-value">{stats.totalStudents}</div>
        </div>
        <div className="stat-card">
          <h3>Total Teachers</h3>
          <div className="stat-value">{stats.totalTeachers}</div>
        </div>
        <div className="stat-card">
          <h3>Classes</h3>
          <div className="stat-value">{stats.totalClasses}</div>
        </div>
        <div className="stat-card">
          <h3>Present Today</h3>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.presentToday}</div>
        </div>
      </div>
      
      <div className="dashboard-actions">
        <Link href="/students/new" className="action-card">
          <h3>➕ Add Student</h3>
          <p>Register new student</p>
        </Link>
        <Link href="/attendance/mark" className="action-card">
          <h3>📋 Take Attendance</h3>
          <p>Mark today's attendance</p>
        </Link>
        <Link href="/classes/new" className="action-card">
          <h3>🏫 Add Class</h3>
          <p>Create new class</p>
        </Link>
        <Link href="/fees/payment" className="action-card">
          <h3>💰 Record Payment</h3>
          <p>Process fee payment</p>
        </Link>
      </div>
      
      <div className="card">
        <h2>Classes Overview</h2>
        {stats.classesWithStudents.length === 0 ? (
          <p>No classes created yet.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Class Name</th>
                  <th>Students Enrolled</th>
                </tr>
              </thead>
              <tbody>
                {stats.classesWithStudents.map(cls => (
                  <tr key={cls.name}>
                    <td>{cls.name}</td>
                    <td>{cls.student_count} students</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <div className="card">
        <h2>Recent Enrollments</h2>
        {stats.recentStudents.length === 0 ? (
          <p>No students enrolled yet.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Admission #</th>
                  <th>Full Name</th>
                  <th>Enrollment Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentStudents.map(student => (
                  <tr key={student.admission_number}>
                    <td>{student.admission_number}</td>
                    <td>{student.first_name} {student.last_name}</td>
                    <td>{formatDate(student.enrollment_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ marginTop: '15px' }}>
          <Link href="/students" className="btn-primary" style={{ textDecoration: 'none' }}>
            View All Students →
          </Link>
        </div>
      </div>
    </div>
  );
}