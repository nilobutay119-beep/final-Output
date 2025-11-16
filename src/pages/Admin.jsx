import React, { useState, useEffect } from "react";
import "./Admin.css";
import { useNavigate } from "react-router-dom";

function Admin({ onLogout }) {
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [editData, setEditData] = useState({
    first: "",
    middle: "",
    last: "",
    section: "A",
    grade: "",
  });

  const [isVerified, setIsVerified] = useState(false);

  // Verify admin session
  useEffect(() => {
    const loggedIn = sessionStorage.getItem("adminLoggedIn");
    if (!loggedIn) return navigate("/home");
    setIsVerified(true);
  }, [navigate]);

  // Load students
  const loadStudents = () => {
    fetch("http://localhost:5000/students")
      .then((res) => res.json())
      .then((data) => {
        // Flatten if backend sends nested data
        if (Array.isArray(data) && data[0]?.students) {
          const flat = data.flatMap((section) =>
            section.students.map((s) => ({ ...s, section: section.section }))
          );
          setStudents(flat);
          return;
        }
        // Flat MySQL response
        setStudents(data);
      })
      .catch((err) => console.error("Error fetching students:", err));
  };

  useEffect(() => {
    if (isVerified) loadStudents();
  }, [isVerified]);

  // Modal handlers
  const openModal = (name) => setActiveModal(name);
  const closeModal = () => {
    setActiveModal(null);
    setSelectedStudent(null);
  };

  // Edit student
  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setEditData({
      first: student.first,
      middle: student.middle,
      last: student.last,
      section: student.section,
      grade: student.grade || "",
    });
  };

  const handleSave = async () => {
    if (!selectedStudent) return;
    try {
      const id = selectedStudent.id || selectedStudent.student_id || selectedStudent._id;
      const res = await fetch(`http://localhost:5000/students/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });

      if (!res.ok) throw new Error("Update failed");

      alert("✅ Student updated successfully!");
      setSelectedStudent(null);
      loadStudents();
    } catch (err) {
      console.error(err);
      alert("❌ Update failed");
    }
  };

  // Delete student
  const handleDelete = async (student) => {
    const id = student.id || student.student_id || student._id;
    if (!window.confirm("Delete this student?")) return;

    try {
      const res = await fetch(`http://localhost:5000/students/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      alert("🗑️ Student deleted");
      loadStudents();
    } catch (err) {
      console.error(err);
      alert("❌ Delete failed");
    }
  };

  // Group students by section
  const grouped = students.reduce((acc, s) => {
    if (!acc[s.section]) acc[s.section] = [];
    acc[s.section].push(s);
    return acc;
  }, {});

  if (!isVerified) return null;

  return (
    <div className="admin-container">
      <nav className="admin-navbar">
        <h1 className="admin-logo">Admin Dashboard</h1>
      </nav>

      {/* DASHBOARD STATS */}
      <section className="admin-stats">
        <div className="stat-card">
          <h2>{students.length}</h2>
          <p>Registered Students</p>
        </div>
        <div className="stat-card">
          <h2>8</h2>
          <p>Active Instructors</p>
        </div>
        <div className="stat-card">
          <h2>5</h2>
          <p>Pending Reports</p>
        </div>
      </section>

      {/* MAIN MENU */}
      <section className="admin-main">
        <div className="admin-panel">
          <h3>👥 Manage Students</h3>
          <p>View, edit, or manage all registered students.</p>
          <button className="admin-btn" onClick={() => openModal("users")}>
            View Students
          </button>
        </div>
        <div className="admin-panel">
          <h3>📄 Reports</h3>
          <p>Generate attendance and performance reports.</p>
          <button className="admin-btn" onClick={() => openModal("reports")}>
            Open Reports
          </button>
        </div>
        <div className="admin-panel">
          <h3>⚙ Settings</h3>
          <p>Manage admin system configurations.</p>
          <button className="admin-btn" onClick={() => openModal("settings")}>
            System Settings
          </button>
        </div>
      </section>

      {/* STUDENT MODAL */}
      {activeModal === "users" && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <h2>👥 Manage Students</h2>

            {["A", "B", "C", "D"].map((sec) => (
              <div key={sec} className="section-block">
                <h3>📘 Section {sec}</h3>

                <table className="excel-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Full Name</th>
                      <th>Grade</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grouped[sec] && grouped[sec].length > 0 ? (
                      grouped[sec].map((s, i) => (
                        <tr key={s.id || s.student_id || s._id}>
                          <td>{i + 1}</td>
                          <td>
                            {s.last}, {s.first} {s.middle}
                          </td>
                          <td>{s.grade || "—"}</td>
                          <td>
                            <button
                              className="btn-edit"
                              onClick={() => handleEditClick(s)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => handleDelete(s)}
                            >
                              🗑 Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4">No students in this section</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ))}

            {/* EDIT FORM */}
            {selectedStudent && (
              <div className="edit-form">
                <h3>Edit Student</h3>
                <div className="form-grid">
                  <input
                    type="text"
                    value={editData.first}
                    onChange={(e) =>
                      setEditData({ ...editData, first: e.target.value })
                    }
                    placeholder="First Name"
                  />
                  <input
                    type="text"
                    value={editData.middle}
                    onChange={(e) =>
                      setEditData({ ...editData, middle: e.target.value })
                    }
                    placeholder="Middle Name"
                  />
                  <input
                    type="text"
                    value={editData.last}
                    onChange={(e) =>
                      setEditData({ ...editData, last: e.target.value })
                    }
                    placeholder="Last Name"
                  />
                  <select
                    value={editData.section}
                    onChange={(e) =>
                      setEditData({ ...editData, section: e.target.value })
                    }
                  >
                    <option>A</option>
                    <option>B</option>
                    <option>C</option>
                    <option>D</option>
                  </select>
                  <input
                    type="number"
                    value={editData.grade}
                    onChange={(e) =>
                      setEditData({ ...editData, grade: e.target.value })
                    }
                    placeholder="Grade"
                  />
                </div>
                <div className="modal-buttons">
                  <button onClick={handleSave}>Save</button>
                  <button onClick={() => setSelectedStudent(null)}>Cancel</button>
                </div>
              </div>
            )}

            <button className="close-btn" onClick={closeModal}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
