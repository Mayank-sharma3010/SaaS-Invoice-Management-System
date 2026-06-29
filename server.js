const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("./db");
const verifyToken = require("./auth");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const JWT_SECRET = "SECRET_KEY";

/* ================= HOME ================= */
app.get("/", (req, res) => {
  res.send("SaaS Invoice Backend Running ✅");
});

/* ================= SIGNUP ================= */
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const sql = "INSERT INTO users (email, password) VALUES (?, ?)";

  db.query(sql, [email, hashedPassword], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "User already exists / DB error" });
    }
    res.json({ message: "Signup successful" });
  });
});

/* ================= LOGIN ================= */
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) return res.status(500).json({ message: "DB error" });
    if (result.length === 0)
      return res.status(401).json({ message: "User not found" });

    const user = result[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch)
      return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
    });
  });
});

/* ================= CREATE INVOICE ================= */
app.post("/invoices", verifyToken, (req, res) => {
  const { invoice_number, amount, tax, status } = req.body;

  const sql = `
    INSERT INTO invoices (user_id, invoice_number, amount, tax, status)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [req.user.id, invoice_number, amount, tax, status],
    (err) => {
      if (err) {
        console.log("DB ERROR 👉", err);
        return res.status(500).json({ message: "DB error" });
      }
      res.json({ message: "Invoice created successfully ✅" });
    }
  );
});

/* ================= GET INVOICES ================= */
app.get("/invoices", verifyToken, (req, res) => {
  const sql = "SELECT * FROM invoices WHERE user_id = ?";

  db.query(sql, [req.user.id], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error" });
    res.json(result);
  });
});

/* ================= START SERVER ================= */
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});