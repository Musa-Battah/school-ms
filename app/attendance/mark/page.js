'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MarkAttendancePage() {
  const router = useRouter();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Load classes on mount
  useEffect(() => {
    async function loadClasses() {
      const res = await fetch('/api/classes');
      const data = await res.json();
      setClasses(data);
    }
    loadClasses();
  }, []);

  // Load students when class or date changes
  useEffect(() => {
    if (selectedClass && selectedDate) {
      loadStudents();
    }
  }, [selectedClass, selectedDate]);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/attendance?date=${selectedDate}&classId=${selectedClass}`);
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      console.error('Error loading students:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateAttendance = (studentId, status) => {
    setStudents(students.map(student =>
      student.id === studentId ? { ...student, status } : student
    ));
  };

  const updateNotes = (studentId, notes) => {
    setStudents(students.map(student =>
      student.id === studentId ? { ...student, notes } : student
    ));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const attendanceData = students.map(student => ({
      student_id: student.id,
      status: student.status,
      notes: student.notes || ''
    }));

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          class_id: parseInt(selectedClass),
          attendance: attendanceData,
          marked_by: 1 // You'd use actual teacher ID from auth
        })
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Attendance saved successfully!' });
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage({ type: 'error', text: 'Failed to save attendance' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const getStatusCount = () => {
    const counts = { present: 0, absent: 0, late: 0, excused: 0 };
    students.forEach(s => {
      if (counts[s.status] !== undefined) counts[s.status]++;
    });
    return counts;
  };

  const statusCounts = getStatusCount();

  return (
    <div>
      <h1>Mark Attendance</h1>

      <form onSubmit={handleSubmit}>
        {/* Selection Panel */}
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Select Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                required
              >
                <option value="">-- Select Class --</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.student_count || 0} students)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Attendance Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
              />
            </div>
          </div>

          {selectedClass && (
            <button
              type="button"
              onClick={loadStudents}
              className="btn-secondary"
              style={{ marginTop: '10px' }}
            >
              Refresh Students
            </button>
          )}
        </div>

        {/* Summary Panel */}
        {students.length > 0 && (
          <div className="card">
            <h3>Today's Summary</h3>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div>✅ Present: <strong>{statusCounts.present}</strong></div>
              <div>❌ Absent: <strong>{statusCounts.absent}</strong></div>
              <div>⏰ Late: <strong>{statusCounts.late}</strong></div>
              <div>📝 Excused: <strong>{statusCounts.excused}</strong></div>
              <div>👥 Total: <strong>{students.length}</strong></div>
            </div>
          </div>
        )}

        {/* Attendance Table */}
        {loading ? (
          <div className="card">Loading students...</div>
        ) : selectedClass && students.length === 0 ? (
          <div className="card">
            <p>No students found in this class. Enroll students first.</p>
          </div>
        ) : selectedClass && students.length > 0 ? (
          <div className="card attendance-sheet">
            <div className="table-container">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Admission #</th>
                    <th>Student Name</th>
                    <th>Status</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student.id}>
                      <td>{student.admission_number}</td>
                      <td>{student.first_name} {student.last_name}</td>
                      <td>
                        <div className="attendance-radio-group">
                          <label>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="present"
                              checked={student.status === 'present'}
                              onChange={() => updateAttendance(student.id, 'present')}
                            />
                            ✅ Present
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="absent"
                              checked={student.status === 'absent'}
                              onChange={() => updateAttendance(student.id, 'absent')}
                            />
                            ❌ Absent
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="late"
                              checked={student.status === 'late'}
                              onChange={() => updateAttendance(student.id, 'late')}
                            />
                            ⏰ Late
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`status-${student.id}`}
                              value="excused"
                              checked={student.status === 'excused'}
                              onChange={() => updateAttendance(student.id, 'excused')}
                            />
                            📝 Excused
                          </label>
                        </div>
                      </td>
                      <td>
                        <input
                          type="text"
                          placeholder="Optional notes..."
                          value={student.notes || ''}
                          onChange={(e) => updateNotes(student.id, e.target.value)}
                          style={{ width: '100%', fontSize: '12px' }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Reset all statuses to Present?')) {
                    setStudents(students.map(s => ({ ...s, status: 'present', notes: '' })));
                  }
                }}
                className="btn-secondary"
              >
                Reset to Present
              </button>
            </div>

            {message && (
              <div style={{
                marginTop: '15px',
                padding: '10px',
                borderRadius: '8px',
                backgroundColor: message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: message.type === 'success' ? 'var(--success)' : 'var(--danger)'
              }}>
                {message.text}
              </div>
            )}
          </div>
        ) : null}
      </form>
    </div>
  );
}