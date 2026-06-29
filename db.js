const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "mayank007",          // agar password hai to yahan likho
  database: "saas_inovance_system"
});

db.connect((err) => {
  if (err) {
    console.log("❌ DB Connection Failed");
    return;
  }
  console.log("✅ MySQL Connected");
});

module.exports = db;