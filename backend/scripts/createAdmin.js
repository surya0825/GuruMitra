require("dotenv").config();
const { query, pool } = require("../src/config/db");
const [phone, password] = process.argv.slice(2);
async function main() {
  if (
    !/^\d{10}$/.test(phone) ||
    !password ||
    password.length < 6 ||
    Buffer.byteLength(password) > 72
  )
    throw Error("Use a 10-digit phone and 6–72 byte password");
  await query(
    "INSERT INTO users(phone,password_hash,role,status) VALUES(?,?,'admin','approved')",
    [phone, await require("bcryptjs").hash(password, 10)],
  );
  console.log("Admin created");
}
main()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
