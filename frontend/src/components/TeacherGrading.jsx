import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import '../styles/Assignments.css';

const TeacherGrading = () => {
    const { assignmentId } = useParams();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [gradeData, setGradeData] = useState({ grade: '', feedback: '' });

    useEffect(() => {
        fetchSubmissions();
    }, [assignmentId]);

    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/assignments/${assignmentId}/submissions`);
            const data = await response.json();
            setSubmissions(data.submissions || []);
        } catch (error) {
            console.error('Error fetching submissions:', error);
        }
        setLoading(false);
    };

    const handleGrade = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/assignments/grade', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    submission_id: selectedSubmission.id,
                    grade: gradeData.grade,
                    feedback: gradeData.feedback
                })
            });
            if (response.ok) {
                alert('Graded successfully!');
                setSelectedSubmission(null);
                fetchSubmissions();
            } else {
                alert('Failed to grade');
            }
        } catch (error) {
            console.error('Error grading:', error);
        }
    };

    if (loading) return <div className="dashboard-loading"><div className="spinner"></div></div>;

    return (
        <div className="assignments-page">
            <div className="page-header">
                <h1>🎓 Grading</h1>
                <p>Assignment ID: {assignmentId}</p>
            </div>

            <div className="assignments-grid">
                {submissions.length === 0 ? (
                    <div className="empty-state">
                        <h3>No submissions yet.</h3>
                    </div>
                ) : (
                    submissions.map(sub => (
                        <div key={sub.id} className="assignment-card">
                            <div className="assignment-header-row">
                                <h3 className="assignment-title">{sub.student_name}</h3>
                                <span className={`status-badge ${sub.status === 'graded' ? 'badge-graded' : 'badge-submitted'}`}>
                                    {sub.status}
                                </span>
                            </div>
                            <div className="submission-content">
                                <strong>Submitted Content:</strong>
                                <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px', whiteSpace: 'pre-wrap' }}>
                                    {sub.content}
                                </pre>
                                <small>Submitted at: {new Date(sub.submitted_at).toLocaleString()}</small>
                            </div>

                            {sub.status === 'graded' && (
                                <div className="grade-display">
                                    <strong>Grade: {sub.grade}</strong>
                                    <p>Feedback: {sub.feedback}</p>
                                </div>
                            )}

                            <div className="assignment-actions">
                                <button className="btn-primary" onClick={() => {
                                    setSelectedSubmission(sub);
                                    setGradeData({ grade: sub.grade || '', feedback: sub.feedback || '' });
                                }}>
                                    {sub.status === 'graded' ? 'Edit Grade' : 'Grade Submission'}
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {selectedSubmission && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Grade {selectedSubmission.student_name}</h2>
                            <button className="close-btn" onClick={() => setSelectedSubmission(null)}>×</button>
                        </div>
                        <form onSubmit={handleGrade}>
                            <div className="form-group">
                                <label>Grade</label>
                                <input
                                    type="number"
                                    className="field-input"
                                    value={gradeData.grade}
                                    onChange={e => setGradeData({ ...gradeData, grade: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Feedback</label>
                                <textarea
                                    className="field-input"
                                    rows="4"
                                    value={gradeData.feedback}
                                    onChange={e => setGradeData({ ...gradeData, feedback: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-submit">Submit Grade</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherGrading;
