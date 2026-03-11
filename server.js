const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const path = require("path"); // <- needed for correct paths
const app = express();
const db = new sqlite3.Database("./database.db");

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // serve public folder

// Ensure visiting '/' serves index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Database setup
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS tasks(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    status TEXT
  )`);

  db.run(`INSERT OR IGNORE INTO users(username,password,role)
    VALUES("teacher1","123","teacher"),
          ("student1","123","student")`);
});

// Login route
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.get(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, row) => {
      if (row) res.json(row);
      else res.status(401).json({ error: "Invalid login" });
    }
  );
});

// Add task
app.post("/add-task", (req, res) => {
  const { user_id, title } = req.body;
  db.run(
    "INSERT INTO tasks(user_id,title,status) VALUES(?,?,?)",
    [user_id, title, "Pending"],
    () => res.json({ success: true })
  );
});

// Get tasks for a user
app.get("/tasks/:id", (req, res) => {
  db.all(
    "SELECT * FROM tasks WHERE user_id=?",
    [req.params.id],
    (err, rows) => res.json(rows)
  );
});

// Listen on the correct port for Render
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));