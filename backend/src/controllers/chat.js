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
exports.history = async ({ user, params }) => {
  const r = await accepted(user.id, params.requestId);
  return query("SELECT * FROM messages WHERE request_id=? ORDER BY id", [r.id]);
};
