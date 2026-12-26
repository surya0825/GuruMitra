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
exports.create = async ({ user, body }) => {
  const { type } = body;
  let message = clean(body.message, 2000);
  check(
    message && ["query", "find_mentor_help", "complaint"].includes(type),
    "Enter a message",
  );
  if (type === "complaint") {
    const r = await accepted(user.id, body.requestId);
    message = "Request #" + r.id + " — " + message;
  }
  const result = await query(
    "INSERT INTO support_tickets(user_id,type,message) VALUES(?,?,?)",
    [user.id, type, message],
  );
  return { id: result.insertId, status: "open" };
};
exports.mine = ({ user }) =>
  query("SELECT * FROM support_tickets WHERE user_id=? ORDER BY id DESC", [
    user.id,
  ]);
