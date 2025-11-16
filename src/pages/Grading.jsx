import React, { useEffect, useState, useCallback } from "react";
import "./Grading.css"; // Ensure this path is correct

export default function Grading() {
  const [sections] = useState(["A", "B", "C", "D"]);
  const [students, setStudents] = useState({});
  const [grades, setGrades] = useState({});
  // Use a state for the currently active tab (section)
  const [selectedSection, setSelectedSection] = useState("A");

  // ===============================
  // ✅ Fetch Students + Grades
  // ===============================
  const fetchSectionData = useCallback(async () => {
    try {
      const sectionData = {};
      const gradeData = {};

      for (const section of sections) {
        // --- Fetch Students ---
        const studentsRes = await fetch(
          `http://localhost:5000/students/${section}`
        );
        const studentsList = await studentsRes.json();

        // --- Fetch Grades ---
        const gradesRes = await fetch(
          `http://localhost:5000/grades/${section}`
        );
        const gradesList = await gradesRes.json();

        // Map grades by student_id
        const gradeMap = {};
        gradesList.forEach((g) => {
          gradeMap[g.student_id] = {
            total_present: g.total_present,
            grade: g.grade,
          };
        });

        // Combine student data with their current grades/attendance
        sectionData[section] = studentsList.map((s) => ({
          ...s,
          total_present: gradeMap[s.id]?.total_present || 0,
          grade: gradeMap[s.id]?.grade || 0,
        }));

        // Populate the separate `grades` state for input control
        studentsList.forEach((s, idx) => {
          // Key format: "Section-Index" (e.g., "A-0", "B-5")
          gradeData[`${section}-${idx}`] = gradeMap[s.id]?.grade || 0;
        });
      }

      setStudents(sectionData);
      setGrades(gradeData);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
    }
  }, [sections]);

  useEffect(() => {
    fetchSectionData();
  }, [fetchSectionData]);

  // ===============================
  // Handle grade input
  // ===============================
  const handleGradeChange = (section, idx, value) => {
    // Only allow numbers between 0 and 100
    const numberValue = parseFloat(value);
    if (value === "" || (numberValue >= 0 && numberValue <= 100)) {
        setGrades({ ...grades, [`${section}-${idx}`]: value });
    }
  };

  // ===============================
  // Save Grades to Backend
  // ===============================
  const handleSaveGrades = async () => {
    try {
      const allGrades = [];

      for (const section of sections) {
        if (!students[section]) continue;

        students[section].forEach((s, idx) => {
          // Get the grade from the grades state, defaulting to 0 if not set
          const rawGrade = grades[`${section}-${idx}`];
          const grade = rawGrade === "" ? 0 : parseFloat(rawGrade);

          allGrades.push({
            student_id: s.id,
            section,
            total_present: s.total_present,
            grade: grade,
          });
        });
      }

      const res = await fetch("http://localhost:5000/grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(allGrades),
      });

      if (res.ok) alert("✅ Grades saved successfully!");
      else alert("❌ Failed to save grades");
    } catch (err) {
      alert("❌ Error saving grades.");
      console.error(err);
    }
  };

  // The current list of students to display based on the active tab
  const currentStudents = students[selectedSection] || [];

  return (
    <div className="grading-container">
      <nav className="navbar">
        <h1>Grading Management</h1>
      </nav>

      {/* TABS FOR SECTION SELECTION */}
      <div className="tab-container">
        {sections.map((section) => (
          <button
            key={section}
            className={`tab-btn ${selectedSection === section ? "active" : ""}`}
            onClick={() => setSelectedSection(section)}
          >
            Section {section}
          </button>
        ))}
      </div>
      
      <hr className="divider"/>

      {/* STUDENT TABLE DISPLAY (No Modal) */}
      <div className="section-content">
        <h2>Section {selectedSection} Roster</h2>

        {currentStudents.length > 0 ? (
          <table className="grading-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Total Present</th>
                <th>Grade</th>
              </tr>
            </thead>

            <tbody>
              {currentStudents.map((s, idx) => (
                <tr key={s.id}>
                  <td>{idx + 1}</td>
                  <td>{`${s.first} ${s.middle} ${s.last}`}</td>
                  <td>{s.total_present}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      placeholder="e.g., 95.5"
                      // Use the dedicated grades state for the input value
                      value={grades[`${selectedSection}-${idx}`] || ""}
                      onChange={(e) =>
                        handleGradeChange(selectedSection, idx, e.target.value)
                      }
                      className="grade-input"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-students">No students found for this section.</p>
        )}
      </div>

      {/* FLOATING ACTION BUTTON to Save All Grades */}
      <button className="save-btn" onClick={handleSaveGrades}>
        💾 Save All Grades
      </button>
    </div>
  );
}