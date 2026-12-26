const {
  query,
  transaction,
  check,
  clean,
  field,
  id,
  criteria,
  saveProfile,
  profileSQL,
  unpack,
  accepted,
} = require("../common");
const bcrypt = require("bcryptjs"),
  jwt = require("jsonwebtoken");
function credentials({ phone, password }) {
  check(
    typeof phone === "string" &&
      /^\d{10}$/.test(phone) &&
      typeof password === "string" &&
      password.length >= 6 &&
      Buffer.byteLength(password) <= 72,
    "Use a 10-digit phone and a password of 6 to 72 bytes",
  );
}
exports.register = async ({ body: b }) => {
  credentials(b);
  check(["parent", "mentor"].includes(b.role));
  const hash = await bcrypt.hash(b.password, 10);
  return transaction(async (db) => {
    const r = await query(
      "INSERT INTO users(phone,password_hash,role) VALUES(?,?,?)",
      [b.phone, hash, b.role],
      db,
    );
    if (b.role === "mentor") await saveProfile(db, r.insertId, b, true);
    return { id: r.insertId, status: "pending" };
  });
};
exports.login = async ({ body: b }) => {
  credentials(b);
  const [u] = await query(
    "SELECT id,role,status,password_hash FROM users WHERE phone=?",
    [b.phone],
  );
  check(
    u && (await bcrypt.compare(b.password, u.password_hash)),
    "Incorrect phone or password",
    401,
  );
  const { id, role, status } = u;
  return {
    user: { id, role, status },
    token: jwt.sign({ id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }),
  };
};
exports.me = (req) => req.user;
