import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './i18n'; // Initialize i18n translations
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ImprovedLogin from './components/ImprovedLogin';
import LearningPath from './components/LearningPath';
import AdaptiveAssessment from './components/AdaptiveAssessment';
import ImprovedAIChatbot from './components/ImprovedAIChatbot';
import StudyPlanner from './components/StudyPlanner';
import Achievements from './components/Achievements';
import TeacherDashboard from './components/TeacherDashboard';
import TeacherAssignments from './components/TeacherAssignments';
import TeacherGrading from './components/TeacherGrading';
import TeacherAnnouncements from './components/TeacherAnnouncements';
import StudentAnnouncements from './components/StudentAnnouncements';
import TeacherStudents from './components/TeacherStudents';
import TeacherAttendance from './components/TeacherAttendance';
import Assignments from './components/Assignments';
import MockTests from './components/MockTests';
import Goals from './components/Goals';
import LearningStyle from './components/LearningStyle';
import Notifications from './components/Notifications';
import Attendance from './components/Attendance';
import PeerCollaboration from './components/PeerCollaboration';
import EssayEvaluator from './components/EssayEvaluator';
import MyProfile from './components/MyProfile';
import Contact from './components/Contact';
import './styles/App.css';

function ProtectedRoute({ children }) {
  const user = localStorage.getItem('user');
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  const [user, setUser] = React.useState(() => {
    const s = localStorage.getItem('user');
    return s ? JSON.parse(s) : null;
  });

  // Re-read user whenever localStorage changes (e.g. after login/logout)
  React.useEffect(() => {
    const sync = () => {
      const s = localStorage.getItem('user');
      setUser(s ? JSON.parse(s) : null);
    };
    window.addEventListener('storage', sync);
    // Also poll on focus (handles same-tab navigation after login)
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  return (
    <Router>
      <div className="app">
        {user && <Navbar />}
        <Routes>
          <Route path="/login" element={<ImprovedLogin />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                {user?.role === 'teacher' || user?.role === 'mentor' ? <TeacherDashboard user={user} /> : <Dashboard user={user} />}
              </ProtectedRoute>
            }
          />
          <Route
            path="/learning-path"
            element={
              <ProtectedRoute>
                <LearningPath />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessment"
            element={
              <ProtectedRoute>
                <AdaptiveAssessment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chatbot"
            element={
              <ProtectedRoute>
                <ImprovedAIChatbot />
              </ProtectedRoute>
            }
          />
          <Route
            path="/study-planner"
            element={
              <ProtectedRoute>
                <StudyPlanner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/achievements"
            element={
              <ProtectedRoute>
                <Achievements />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher-dashboard"
            element={
              <ProtectedRoute>
                <TeacherDashboard user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/assignments"
            element={
              <ProtectedRoute>
                <TeacherAssignments user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/assignments/:assignmentId/grade"
            element={
              <ProtectedRoute>
                <TeacherGrading user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/announcements"
            element={
              <ProtectedRoute>
                <TeacherAnnouncements user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/students"
            element={
              <ProtectedRoute>
                <TeacherStudents user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/attendance"
            element={
              <ProtectedRoute>
                <TeacherAttendance user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assignments"
            element={
              <ProtectedRoute>
                <Assignments user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/announcements"
            element={
              <ProtectedRoute>
                <StudentAnnouncements user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/resources"
            element={
              <ProtectedRoute>
                <TeacherAssignments user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/reports"
            element={
              <ProtectedRoute>
                <TeacherStudents user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mock-tests"
            element={
              <ProtectedRoute>
                <MockTests user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/goals"
            element={
              <ProtectedRoute>
                <Goals user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learning-style"
            element={
              <ProtectedRoute>
                <LearningStyle user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance"
            element={
              <ProtectedRoute>
                <Attendance user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/collaboration"
            element={
              <ProtectedRoute>
                <PeerCollaboration user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/essay-evaluator"
            element={
              <ProtectedRoute>
                <EssayEvaluator user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <MyProfile user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contact"
            element={
              <ProtectedRoute>
                <Contact user={user} />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </div>
    </Router>
  );
}
