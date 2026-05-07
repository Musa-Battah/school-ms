'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function StudentList({ students: initialStudents }) {
  const [students, setStudents] = useState(initialStudents);
  const [searchTerm, setSearchTerm] = useState('');
  const [mounted, setMounted] = useState(false);
  
  // Enrollment modal state
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [academicYear, setAcademicYear] = useState('2024/2025');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredStudents = students.filter(student => {
    const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
    const admissionNum = student.admission_number.toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return fullName.includes(search) || admissionNum.includes(search);
  });
  
  const handleDelete = async (id, name) => {
    if (confirm(`Delete student ${name}?`)) {
      const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStudents(students.filter(s => s.id !== id));
      } else {
        alert('Failed to delete student');
      }
    }
  };
  
  const loadClasses = async () => {
    const res = await fetch('/api/classes');
    const data = await res.json();
    setClasses(data);
  };
  
  const handleEnroll = async (student) => {
    setSelectedStudent(student);
    await loadClasses();
    setShowEnrollModal(true);
  };
  
  const submitEnrollment = async () => {
    if (!selectedClass) {
      alert('Please select a class');
      return;
    }
    
    setEnrolling(true);
    
    try {
      const res = await fetch('/api/enrollment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudent.id,
          class_id: parseInt(selectedClass),
          academic_year: academicYear
        })
      });
      
      if (res.ok) {
        setShowEnrollModal(false);
        alert(`Successfully enrolled ${selectedStudent.first_name} ${selectedStudent.last_name}`);
        // Refresh the page to show updated class info
        window.location.reload();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to enroll student');
      }
    } catch (err) {
      alert('Network error. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    if (!mounted) return '';
    return new Date(dateString).toLocaleDateString('en-NG');
  };
  
  return (
    <div>
      {/* Search Bar */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>🔍 Search Students</label>
          <input
            type="text"
            placeholder="Search by name or admission number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '12px' }}
          />
        </div>
      </div>
      
      {/* Students Table */}
      {filteredStudents.length === 0 ? (
        <div className="card">
          <p>No students found. {searchTerm ? 'Try a different search term.' : 'Add your first student!'}</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="student-table">
            <thead>
              <tr>
                <th>Admission #</th>
                <th>Full Name</th>
                <th>Date of Birth</th>
                <th>Classes</th>
                <th>Parent</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map(student => (
                <tr key={student.id}>
                  <td>{student.admission_number}</td>
                  <td>
                    <Link href={`/students/${student.id}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      {student.first_name} {student.last_name}
                    </Link>
                  </td>
                  <td>{formatDate(student.date_of_birth)}</td>
                  <td>{student.class_names || 'Not enrolled'}</td>
                  <td>{student.parent_name || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <Link href={`/students/${student.id}`} className="btn-small" style={{ 
                        padding: '4px 8px', 
                        fontSize: '12px', 
                        backgroundColor: 'var(--accent)',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '4px'
                      }}>
                        View
                      </Link>
                      <button 
                        onClick={() => handleEnroll(student)}
                        className="btn-small"
                        style={{ 
                          padding: '4px 8px', 
                          fontSize: '12px', 
                          backgroundColor: 'var(--success)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        Enroll
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id, `${student.first_name} ${student.last_name}`)}
                        className="btn-small"
                        style={{ 
                          padding: '4px 8px', 
                          fontSize: '12px', 
                          backgroundColor: 'var(--danger)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      <div style={{ marginTop: '15px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
        Total: {filteredStudents.length} student(s)
      </div>
      
      {/* Enrollment Modal */}
      {showEnrollModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ maxWidth: '450px', width: '90%' }}>
            <h3>Enroll Student</h3>
            <p>
              <strong>{selectedStudent?.first_name} {selectedStudent?.last_name}</strong><br />
              Admission: {selectedStudent?.admission_number}
            </p>
            
            <div className="form-group">
              <label>Select Class *</label>
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value)}
                required
              >
                <option value="">-- Select Class --</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Capacity: {c.capacity || 30})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Academic Year *</label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="e.g., 2024/2025"
                required
              />
            </div>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button 
                onClick={submitEnrollment} 
                className="btn-primary" 
                disabled={enrolling}
              >
                {enrolling ? 'Enrolling...' : 'Confirm Enrollment'}
              </button>
              <button 
                onClick={() => setShowEnrollModal(false)} 
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}