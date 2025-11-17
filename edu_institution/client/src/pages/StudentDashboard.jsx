import { useEffect, useState } from "react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const { logout } = useAuth();

  const fetchData = async () => {
    const [cRes, eRes] = await Promise.all([
      api.get("/student/courses"),
      api.get("/student/my-enrollments")
    ]);
    setCourses(cRes.data);
    setMyEnrollments(eRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const enroll = async (courseId) => {
    await api.post(`/student/enroll/${courseId}`);
    fetchData();
  };

  const enrolledCourseIds = new Set(
    myEnrollments.map((e) => e.course?._id).filter(Boolean)
  );

  const availableCourses = courses.filter(
    (c) => !enrolledCourseIds.has(c._id)
  );

  return (
    <div>
      <header className="dash-header">
        <h2>Student Dashboard</h2>
        <button onClick={logout}>Logout</button>
      </header>

      <section className="grid">
        <div className="card">
          <h3>Available Courses</h3>
          <ul>
            {availableCourses.map((c) => (
              <li key={c._id} className="course-item">
                <div>
                  <strong>{c.title}</strong>
                  <div className="muted">{c.description}</div>
                  {Array.isArray(c.subjects) && c.subjects.length > 0 && (
                    <div className="muted">
                      Subjects: {c.subjects.join(", ")}
                    </div>
                  )}
                </div>
                <button onClick={() => enroll(c._id)}>Enroll</button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3>My Enrollments</h3>
          <ul>
            {myEnrollments.map((e) => (
              <li key={e._id}>{e.course?.title}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;
