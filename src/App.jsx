import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Grading from "./pages/Grading";
import Settings from "./pages/Settings";
import AuthForm from "./pages/AuthForm";
import Admin from "./pages/Admin";
import "./App.css";

function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState("");
  const [studentsData, setStudentsData] = useState({ A: [], B: [], C: [], D: [] });
  const [student, setStudent] = useState({ first: "", middle: "", last: "" });
  const [tableSection, setTableSection] = useState("");
  const [attendance, setAttendance] = useState({});
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [admin, setAdmin] = useState({ username: "", password: "" });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(
    !!sessionStorage.getItem("adminLoggedIn")
  );

  const navigate = useNavigate();
  const location = useLocation();
  const hideSidebar = location.pathname === "/";

  // ✅ Load students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const sections = ["A", "B", "C", "D"];
        const updatedData = {};
        for (const section of sections) {
          const res = await fetch(`http://localhost:5000/students/${section}`);
          const data = await res.json();
          updatedData[section] = data;
        }
        setStudentsData(updatedData);
      } catch (err) {
        console.error("❌ Error fetching students:", err);
      }
    };
    fetchStudents();
  }, []);

  // ✅ Add student
  const handleOpenModal = (section) => {
    setCurrentSection(section);
    setModalOpen(true);
    setStudent({ first: "", middle: "", last: "" });
  };

  const handleAddStudent = async () => {
    const { first, middle, last } = student;
    if (!first.trim() && !last.trim()) return;
    try {
      await fetch("http://localhost:5000/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first, middle, last, section: currentSection }),
      });
      alert("✅ Student added successfully!");
      const res = await fetch(`http://localhost:5000/students/${currentSection}`);
      const updatedList = await res.json();
      setStudentsData({ ...studentsData, [currentSection]: updatedList });
      setModalOpen(false);
      setTableSection(currentSection);
    } catch (err) {
      console.error(err);
      alert("❌ Error adding student");
    }
  };

  // ✅ Attendance
  const handleToggleTable = (section) => {
    setTableSection(tableSection === section ? "" : section);
  };
  const toggleAttendance = (section, idx, day) => {
    const key = `${section}-${idx}`;
    const current = attendance[key] || { Mon: false, Tue: false, Wed: false, Thu: false, Fri: false };
    const updated = { ...current, [day]: !current[day] };
    setAttendance({ ...attendance, [key]: updated });
  };

  // ✅ Logout
  const handleLogout = () => {
    if (isAdminLoggedIn) {
      setIsAdminLoggedIn(false);
      sessionStorage.removeItem("adminLoggedIn");
      alert("👋 Admin logged out.");
      navigate("/home");
    } else {
      alert("You have been logged out.");
      navigate("/");
    }
  };

  // ✅ Admin Login
  const handleAdminLogin = (e) => {
    e.preventDefault();
    const { username, password } = admin;
    if (username === "admin" && password === "1234") {
      alert("✅ Welcome, Admin!");
      setIsAdminLoggedIn(true);
      sessionStorage.setItem("adminLoggedIn", "true");
      setAdminModalOpen(false);
      navigate("/admin");
    } else {
      alert("❌ Invalid credentials!");
    }
  };

  return (
    <div className="app-container">
      {!hideSidebar && (
        <aside className="sidebar">
          <ul>
            <li>
              <NavLink to="/home" className={({ isActive }) => (isActive ? "active-link" : "")}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/grading" className={({ isActive }) => (isActive ? "active-link" : "")}>
                Gradings
              </NavLink>
            </li>
            <li>
              <NavLink to="/settings" className={({ isActive }) => (isActive ? "active-link" : "")}>
                Settings
              </NavLink>
            </li>
            <li>
              <button
                className="admin-btn"
                onClick={() => setAdminModalOpen(true)}
                style={{
                  background: "none",
                  border: "none",
                  color: "inherit",
                  cursor: "pointer",
                  textAlign: "left",
                  padding: "8px 16px",
                  width: "100%",
                }}
              >
                Admin
              </button>
            </li>
          </ul>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </aside>
      )}

      <div className="main-content">
        <Routes>
          <Route path="/" element={<AuthForm />} />
          <Route path="/home" element={<HomePage
            handleOpenModal={handleOpenModal}
            handleToggleTable={handleToggleTable}
            tableSection={tableSection}
            studentsData={studentsData}
            attendance={attendance}
            toggleAttendance={toggleAttendance}
          />} />
          <Route
                path="/grading"
                element={<Grading studentsData={studentsData} />}
              />
          <Route path="/settings" element={<Settings />} />
          {isAdminLoggedIn && <Route path="/admin" element={<Admin onLogout={handleLogout} />} />}
        </Routes>
      </div>

      {/* Add Student Modal */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>Add Student to Section {currentSection}</h2>
            <div className="input-group">
              <input
                type="text"
                value={student.first}
                onChange={(e) => setStudent({ ...student, first: e.target.value })}
              />
              <label className="user-label">First Name</label>
            </div>
            <div className="input-group">
              <input
                type="text"
                value={student.middle}
                onChange={(e) => setStudent({ ...student, middle: e.target.value })}
              />
              <label className="user-label">Middle Name</label>
            </div>
            <div className="input-group">
              <input
                type="text"
                value={student.last}
                onChange={(e) => setStudent({ ...student, last: e.target.value })}
              />
              <label className="user-label">Last Name</label>
            </div>
            <div className="modal-buttons">
              <button onClick={handleAddStudent}>Add</button>
              <button onClick={() => setModalOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Login Modal */}
      {adminModalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2> Admin Login</h2>
            <form onSubmit={handleAdminLogin}>
              <div className="input-group">
                <input
                  type="text"
                  value={admin.username}
                  onChange={(e) => setAdmin({ ...admin, username: e.target.value })}
                  required
                />
                <label className="user-label">Username</label>
              </div>
              <div className="input-group">
                <input
                  type="password"
                  value={admin.password}
                  onChange={(e) => setAdmin({ ...admin, password: e.target.value })}
                  required
                />
                <label className="user-label">Password</label>
              </div>
              <div className="modal-buttons">
                <button type="submit">Login</button>
                <button type="button" onClick={() => setAdminModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ✅ Extracted Home Page
function HomePage({ handleOpenModal, handleToggleTable, tableSection, studentsData, attendance, toggleAttendance }) {
  return (
    <>
      <nav className="navbar">
        <h1>Attendance Checker System</h1>
      </nav>
      <div className="content">
        <section className="students">
          {["A", "B", "C", "D"].map((section) => (
            <div key={section} className={`student-card ${
              section === "A" ? "green" :
              section === "B" ? "red" :
              section === "C" ? "violet" : "yellow"
            }`}>
              <h2>Section {section}</h2>
              <div className="card-buttons">
                <button className="btn" onClick={() => handleOpenModal(section)}>Add</button>
                <button className="btn" onClick={() => handleToggleTable(section)}>Show List</button>
              </div>
            </div>
          ))}
        </section>

        {tableSection && (
          <div className="student-table">
            <h3>Section {tableSection}</h3>
            {studentsData[tableSection].length > 0 ? (
              <table className="excel-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Full Name</th>
                    <th>Mon</th>
                    <th>Tue</th>
                    <th>Wed</th>
                    <th>Thu</th>
                    <th>Fri</th>
                    <th>Total Present</th>
                  </tr>
                </thead>
                <tbody>
                  {studentsData[tableSection].map((s, idx) => {
                    const key = `${tableSection}-${idx}`;
                    const studentAttendance = attendance[key] || {};
                    const totalPresent = Object.values(studentAttendance).filter(Boolean).length;
                    return (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>{`${s.first} ${s.middle} ${s.last}`}</td>
                        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
                          <td key={day}>
                            <input
                              type="checkbox"
                              checked={studentAttendance[day] || false}
                              onChange={() => toggleAttendance(tableSection, idx, day)}
                            />
                          </td>
                        ))}
                        <td>{totalPresent}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p>No students yet</p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}
