import React, { useState, useEffect } from 'react';
import '../styles/TeacherDashboard.css';

const TeacherStudents = ({ user }) => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/teacher/students');
            const data = await response.json();
            setStudents(data || []);
        } catch (error) {
            console.error('Error fetching students:', error);
        }
        setLoading(false);
    };

    if (loading) return <div className="dashboard-loading"><div className="spinner"></div></div>;

    return (
        <div className="teacher-dashboard">
            <div className="dashboard-header">
                <h1>👥 My Students</h1>
                <p className="subtitle">Class roster and performance overview</p>
            </div>

            <div className="dashboard-card">
                <div className="table-responsive">
                    <table className="students-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '2px solid #eee' }}>
                                <th style={{ padding: '12px' }}>Name</th>
                                <th style={{ padding: '12px' }}>Email</th>
                                <th style={{ padding: '12px' }}>Avg Grade</th>
                                <th style={{ padding: '12px' }}>Engagement</th>
                                <th style={{ padding: '12px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center' }}>No students found.</td></tr>
                            ) : (
                                students.map(student => (
                                    <tr key={student.id} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: 'bold' }}>{student.username}</div>
                                        </td>
                                        <td style={{ padding: '12px' }}>{student.email}</td>
                                        <td style={{ padding: '12px' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '12px',
                                                backgroundColor: student.average_grade >= 80 ? '#e6f4ea' : student.average_grade >= 60 ? '#fff8e1' : '#fce8e6',
                                                color: student.average_grade >= 80 ? '#1e8e3e' : student.average_grade >= 60 ? '#f9a825' : '#c5221f'
                                            }}>
                                                {student.average_grade}%
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px' }}>{student.engagement}%</td>
                                        <td style={{ padding: '12px' }}>
                                            <button className="btn-outline">View Profile</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TeacherStudents;
