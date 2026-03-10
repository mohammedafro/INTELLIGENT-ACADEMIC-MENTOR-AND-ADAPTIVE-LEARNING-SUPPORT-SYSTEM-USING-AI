import React, { useState, useEffect } from 'react';
import '../styles/TeacherDashboard.css'; // Reusing dashboard styles

const TeacherAttendance = ({ user }) => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendanceData, setAttendanceData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchAttendance();
    }, [date, user]);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/class-attendance?teacher_username=${user.username}&date=${date}`);
            const data = await response.json();
            if (response.ok) {
                setAttendanceData(data.attendance || []);
            } else {
                console.error('Failed to fetch attendance:', data.error);
            }
        } catch (error) {
            console.error('Error fetching attendance:', error);
        }
        setLoading(false);
    };

    const handleStatusChange = (studentId, status) => {
        setAttendanceData(prevData =>
            prevData.map(record =>
                record.student_id === studentId ? { ...record, status } : record
            )
        );
    };

    const saveAttendance = async () => {
        setSaving(true);
        try {
            const payload = {
                teacher_username: user.username,
                date: date,
                records: attendanceData.map(r => ({
                    student_id: r.student_id,
                    status: r.status
                }))
            };

            const response = await fetch('/api/class-attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                alert('Attendance saved successfully!');
                fetchAttendance(); // Refresh to ensure sync
            } else {
                alert('Failed to save attendance.');
            }
        } catch (error) {
            console.error('Error saving attendance:', error);
            alert('Error saving attendance.');
        }
        setSaving(false);
    };

    if (loading && attendanceData.length === 0) return <div className="dashboard-loading"><div className="spinner"></div></div>;

    return (
        <div className="teacher-dashboard">
            <div className="dashboard-header">
                <h1>📅 Track Attendance</h1>
                <div className="date-picker-container">
                    <label>Date: </label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="field-input"
                        style={{ maxWidth: '200px', display: 'inline-block', marginLeft: '10px' }}
                    />
                </div>
            </div>

            <div className="dashboard-card">
                <div className="table-responsive">
                    <table className="students-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '2px solid #eee' }}>
                                <th style={{ padding: '12px' }}>Student Name</th>
                                <th style={{ padding: '12px' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendanceData.length === 0 ? (
                                <tr><td colSpan="2" style={{ padding: '20px', textAlign: 'center' }}>No students found.</td></tr>
                            ) : (
                                attendanceData.map(record => (
                                    <tr key={record.student_id} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: 'bold' }}>{record.student_name}</div>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <div className="attendance-options">
                                                {['present', 'absent', 'late', 'excused'].map(status => (
                                                    <label key={status} style={{ marginRight: '15px', cursor: 'pointer', textTransform: 'capitalize' }}>
                                                        <input
                                                            type="radio"
                                                            name={`status-${record.student_id}`}
                                                            value={status}
                                                            checked={record.status === status}
                                                            onChange={() => handleStatusChange(record.student_id, status)}
                                                            style={{ marginRight: '5px' }}
                                                        />
                                                        <span style={{
                                                            color: status === 'present' ? 'green' :
                                                                status === 'absent' ? 'red' :
                                                                    status === 'late' ? 'orange' : 'gray',
                                                            fontWeight: record.status === status ? 'bold' : 'normal'
                                                        }}>
                                                            {status}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                    <button
                        className="btn-primary"
                        onClick={saveAttendance}
                        disabled={saving || loading}
                    >
                        {saving ? 'Saving...' : 'Save Attendance'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TeacherAttendance;
