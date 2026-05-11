const mysql = require("mysql2/promise");
(async () => {
  const pool = mysql.createPool({ host: "localhost", user: "root", password: "root", database: "cpm_project" });
  try {
    const [rows] = await pool.query("SELECT * FROM tasks");
    console.log("rows", rows.length);
  } catch (e) {
    console.error("caught", e.code, e.message);
  }
})();
