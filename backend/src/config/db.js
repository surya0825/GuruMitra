const e = process.env;
const pool = require("mysql2/promise").createPool({
  host: e.DB_HOST,
  port: Number(e.DB_PORT || 3306),
  user: e.DB_USER,
  password: e.DB_PASSWORD,
  database: e.DB_NAME,
  ssl: e.DB_SSL === "true" || /\.tidbcloud\.com$/i.test(e.DB_HOST || "")
    ? { rejectUnauthorized: true, verifyIdentity: true, minVersion: "TLSv1.2" }
    : undefined,
  timezone: "Z",
  connectionLimit: 10,
});
pool.on("connection", (connection) =>
  connection.query("SET time_zone = '+00:00'"),
);
const query = async (sql, args = [], db = pool) =>
  (await db.execute(sql, args))[0];
async function transaction(fn) {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const value = await fn(db);
    await db.commit();
    return value;
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    db.release();
  }
}
module.exports = { pool, query, transaction };
