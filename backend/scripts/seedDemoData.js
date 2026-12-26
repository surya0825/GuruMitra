require("dotenv").config();
const { pool } = require("../src/config/db");
const { transaction, query, saveProfile } = require("../src/common");
async function seed() {
  const hash = await require("bcryptjs").hash("Demo@123", 10);
  await transaction(async (db) => {
    for (const [phone, role, name, area, subjects, modes] of [
      ["9000000000", "parent"],
      [
        "9000000001",
        "mentor",
        "Ananya Rao",
        "Kurnool",
        [1, 2, 3],
        ["offline", "online", "group"],
      ],
      [
        "9000000002",
        "mentor",
        "Arjun Reddy",
        "Kurnool West",
        [1, 7, 8],
        ["offline", "online"],
      ],
      [
        "9000000003",
        "mentor",
        "Kavya Devi",
        "Hyderabad",
        [4, 5, 6],
        ["online", "group"],
      ],
    ]) {
      const result = await query(
        "INSERT INTO users(phone,password_hash,role,status) VALUES(?,?,?,'approved')",
        [phone, hash, role],
        db,
      );
      if (name) {
        await saveProfile(
          db,
          result.insertId,
          { name, area, subjects, modes },
          true,
        );
        await query(
          "UPDATE mentor_profiles SET is_available=1 WHERE user_id=?",
          [result.insertId],
          db,
        );
      }
    }
  });
  console.log("Demo accounts ready");
}
seed()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
