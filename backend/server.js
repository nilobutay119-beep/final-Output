import express from "express";
import cors from "cors";
import mysql from "mysql2";
import bcrypt from "bcrypt";
import bodyParser from "body-parser";

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ Connect to MySQL (XAMPP)
const db = mysql.createConnection({
  host: "127.0.0.1", 
  user: "root",
  password: "",
  database: "attendance_system",
});

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err);
    return;
  }
  console.log("✅ Connected to MySQL Database!");
});

/* ===============================
   🧍 USER AUTHENTICATION ROUTES
================================*/
app.post("/register", async (req, res) => {
  const { full_name, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
      [full_name, email, hashedPassword],
      (err) => {
        if (err) {
          console.error(err);
          return res.status(400).json({ message: "Email already exists!" });
        }
        res.status(200).json({ message: "✅ Registration successful!" });
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ message: "Server error" });
    if (result.length === 0) return res.status(401).json({ message: "User not found" });

    const user = result[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ message: "Invalid password" });

    res.status(200).json({ message: "✅ Login successful!", user });
  });
});
// ✅ Fetch ALL students (for Admin Dashboard)
app.get("/students", (req, res) => {
  db.query("SELECT * FROM students", (err, results) => {
    if (err) return res.status(500).send("❌ Error fetching all students");
    res.json(results);
  });
});


/* ===============================
   🎓 STUDENTS ROUTES
================================*/
app.post("/students", (req, res) => {
  const { first, middle, last, section } = req.body;

  db.query(
    "INSERT INTO students (first, middle, last, section) VALUES (?, ?, ?, ?)",
    [first, middle, last, section],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send("❌ Error adding student");
      }

      const studentId = result.insertId;
      // ✅ Automatically create a grade record for the student
      db.query(
        "INSERT INTO grades (student_id, section, total_present, grade) VALUES (?, ?, 0, 0)",
        [studentId, section],
        (err2) => {
          if (err2) console.error("⚠️ Error creating grade entry:", err2);
        }
      );

      res.send("✅ Student added successfully");
    }
  );
});

app.get("/students/:section", (req, res) => {
  const { section } = req.params;
  db.query("SELECT * FROM students WHERE section = ?", [section], (err, results) => {
    if (err) return res.status(500).send("❌ Error fetching students");
    res.json(results);
  });
});

/* ===============================
   🧾 GRADES ROUTES
================================*/

/* ===============================
   🧾 GRADES ROUTES (UPDATED)
================================*/

// ✅ Fetch all grades by section
app.get("/grades/:section", (req, res) => {
  const { section } = req.params;
  db.query(
    `SELECT g.*, s.first, s.middle, s.last 
     FROM grades g 
     JOIN students s ON g.student_id = s.id
     WHERE g.section = ?`,
    [section],
    (err, results) => {
      if (err) {
        console.error("❌ Error fetching grades:", err);
        return res.status(500).json({ message: "Error fetching grades" });
      }
      res.json(results);
    }
  );
});

// ✅ Add or update grades (called from Grading.jsx)
app.post("/grades", (req, res) => {
  const grades = req.body; // Array of { student_id, section, total_present, grade }

  if (!Array.isArray(grades) || grades.length === 0) {
    return res.status(400).send("❌ No grades provided");
  }

  const promises = grades.map((g) => {
    return new Promise((resolve, reject) => {
      db.query(
        "SELECT id FROM grades WHERE student_id = ? AND section = ?",
        [g.student_id, g.section],
        (err, results) => {
          if (err) return reject(err);

          if (results.length > 0) {
            // 🧩 Update existing record
            db.query(
              "UPDATE grades SET total_present = ?, grade = ? WHERE student_id = ? AND section = ?",
              [g.total_present, g.grade, g.student_id, g.section],
              (err2) => (err2 ? reject(err2) : resolve())
            );
          } else {
            // ➕ Insert new record
            db.query(
              "INSERT INTO grades (student_id, section, total_present, grade) VALUES (?, ?, ?, ?)",
              [g.student_id, g.section, g.total_present, g.grade],
              (err3) => (err3 ? reject(err3) : resolve())
            );
          }
        }
      );
    });
  });

  Promise.all(promises)
    .then(() => res.send("✅ Grades saved or updated successfully!"))
    .catch((err) => {
      console.error("❌ Error saving/updating grades:", err);
      res.status(500).send("❌ Server error while saving grades");
    });
});

// ✅ Get grades by section
app.get("/grades/:section", (req, res) => {
  const { section } = req.params;

  const sql = `
    SELECT g.*, s.first, s.middle, s.last 
    FROM grades g
    JOIN students s ON g.student_id = s.id
    WHERE g.section = ?
  `;

  db.query(sql, [section], (err, results) => {
    if (err) {
      console.error("❌ Error fetching grades:", err);
      return res.status(500).send("❌ Server error fetching grades");
    }
    res.json(results);
  });
});


/* ===============================
   🚀 START SERVER
================================*/
app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));
