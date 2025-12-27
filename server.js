const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const multer = require("multer");
const path = require("path");

const app = express();
const db = new sqlite3.Database("database.db");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("public/uploads"));

/* Create Table */
db.run(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  dob TEXT,
  email TEXT,
  mobile TEXT,
  photo TEXT
)
`);

/* Image Upload */
const storage = multer.diskStorage({
  destination: "public/uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

/* CREATE */
app.post("/add", upload.single("photo"), (req, res) => {
  const { name, dob, email, mobile } = req.body;
  const photo = req.file.filename;

  db.run(
    `INSERT INTO users VALUES (NULL, ?, ?, ?, ?, ?)`,
    [name, dob, email, mobile, photo],
    () => res.redirect("/")
  );
});

/* READ */
app.get("/users", (req, res) => {
  db.all("SELECT * FROM users", (err, rows) => {
    res.json(rows);
  });
});

/* DELETE */
app.get("/delete/:id", (req, res) => {
  db.run("DELETE FROM users WHERE id=?", [req.params.id], () => {
    res.redirect("/");
  });
});
/* GET USER BY ID (for edit) */
app.get("/user/:id", (req, res) => {
  db.get(
    "SELECT * FROM users WHERE id = ?",
    [req.params.id],
    (err, row) => {
      if (err) {
        return res.status(500).send(err);
      }
      res.json(row);
    }
  );
});

/* UPDATE */
app.post("/update/:id", upload.single("photo"), (req, res) => {
  const { name, dob, email, mobile } = req.body;

  let query = `
    UPDATE users
    SET name = ?, dob = ?, email = ?, mobile = ?
  `;
  let params = [name, dob, email, mobile];

  if (req.file) {
    query += ", photo = ?";
    params.push(req.file.filename);
  }

  query += " WHERE id = ?";
  params.push(req.params.id);

  db.run(query, params, () => {
    res.redirect("/");
  });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

