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
exports.plan = async ({ user, params, body }) => {
  const r = await accepted(user.id, params.id),
    date = new Date(clean(body.scheduled_at));
  check(
    date > Date.now() && date.getUTCFullYear() < 10000,
    "Select a future date and time",
  );
  const d = await query(
    "INSERT INTO demo_classes(request_id,type,scheduled_at) VALUES(?,?,?)",
    [r.id, r.mode === "online" ? "online" : "offline", date],
  );
  return { id: d.insertId };
};
exports.all = async ({ user, params }) => {
  const r = await accepted(user.id, params.id);
  return query(
    "SELECT * FROM demo_classes WHERE request_id=? ORDER BY id DESC",
    [r.id],
  );
};
exports.update = async ({ user, params, body }) => {
  check(["done", "cancelled"].includes(body.status));
  const [d] = await query("SELECT request_id FROM demo_classes WHERE id=?", [
    id(params.id),
  ]);
  check(d, "Demo not found", 404);
  await accepted(user.id, d.request_id);
  const r = await query(
    "UPDATE demo_classes SET status=? WHERE id=? AND status='planned'",
    [body.status, id(params.id)],
  );
  check(r.affectedRows, "Demo already updated", 409);
  return { status: body.status };
};
