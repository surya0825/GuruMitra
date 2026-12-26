const { query } = require("../config/db");
const { check } = require("./errorHandler");
async function identify(token) {
  let id;
  try {
    id = require("jsonwebtoken").verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    }).id;
  } catch {}
  check(id, "Please sign in again", 401);
  const [user] = await query("SELECT id,role,status FROM users WHERE id=?", [
    id,
  ]);
  check(user, "Please sign in again", 401);
  return user;
}
async function auth(req, res, next) {
  try {
    req.user = await identify(
      req.get("authorization")?.match(/^Bearer (.+)$/)?.[1],
    );
    next();
  } catch (e) {
    next(e);
  }
}
module.exports = { auth, identify };
