import { useEffect, useState } from "react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const AdminDashboard = () => {
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    subjects: ""
  });
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const { logout } = useAuth();

  const fetchData = async () => {
    const [cRes, eRes] = await Promise.all([
      api.get("/admin/courses"),
      api.get("/admin/enrollments")
    ]);
    setCourses(cRes.data);
    setEnrollments(eRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onChange = (e) =>
    setCourseForm({ ...courseForm, [e.target.name]: e.target.value });

  const resetForm = () => {
    setCourseForm({ title: "", description: "", subjects: "" });
    setEditingCourse(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: courseForm.title,
      description: courseForm.description,
      subjects: courseForm.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    };

    if (editingCourse) {
      await api.put(`/admin/courses/${editingCourse._id}`, payload);
    } else {
      await api.post("/admin/courses", payload);
    }

    resetForm();
    fetchData();
  };

  const onEdit = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description || "",
      subjects: (course.subjects || []).join(", ")
    });
  };

  const onDelete = async (courseId) => {
    await api.delete(`/admin/courses/${courseId}`);
    if (editingCourse && editingCourse._id === courseId) {
      resetForm();
    }
    fetchData();
  };

  return (
    <div>
      <header className="dash-header">
        <h2>Admin Dashboard</h2>
        <button onClick={logout}>Logout</button>
      </header>

      <section className="grid">
        <div className="card">
          <h3>{editingCourse ? "Edit Course" : "Add Course"}</h3>
          <form onSubmit={onSubmit} className="form">
            <input
              name="title"
              placeholder="Title"
              value={courseForm.title}
              onChange={onChange}
            />
            <input
              name="description"
              placeholder="Description"
              value={courseForm.description}
              onChange={onChange}
            />
            <input
              name="subjects"
              placeholder="Subjects (comma separated)"
              value={courseForm.subjects}
              onChange={onChange}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit">
                {editingCourse ? "Update" : "Add"}
              </button>
              {editingCourse && (
                <button type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Courses</h3>
          <ul>
            {courses.map((c) => (
              <li key={c._id} className="course-item">
                <div>
                  <strong>{c.title}</strong>
                  {c.description && (
                    <div className="muted">{c.description}</div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button type="button" onClick={() => onEdit(c)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => onDelete(c._id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card">
        <h3>Enrolled Students</h3>
        <ul>
          {enrollments.map((e) => (
            <li key={e._id}>
              {e.student?.name} ({e.student?.email}) · {e.course?.title}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default AdminDashboard;
