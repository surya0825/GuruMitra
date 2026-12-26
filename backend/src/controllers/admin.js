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
exports.users = ({ query: q }) => {
  const status = clean(q.status),
    role = clean(q.role),
    phone = clean(q.q, 15);
  return query(
    `SELECT u.id,u.phone,u.role,u.status,u.created_at,p.name,p.area,
 (SELECT GROUP_CONCAT(mode) FROM mentor_modes WHERE mentor_id=u.id) modes,
 (SELECT GROUP_CONCAT(s.name SEPARATOR ', ') FROM mentor_subjects ms JOIN subjects s ON s.id=ms.subject_id WHERE ms.mentor_id=u.id) subjects
 FROM users u LEFT JOIN mentor_profiles p ON p.user_id=u.id
 WHERE (?='' OR u.status=?) AND (?='' OR u.role=?) AND LOCATE(?,u.phone)>0 ORDER BY u.id DESC`,
    [status, status, role, role, phone],
  );
};
const decide =
  (status) =>
  async ({ params }) => {
    const r = await query(
      "UPDATE users SET status=? WHERE id=? AND role!='admin' AND (status='pending' OR (status='rejected' AND ?='approved'))",
      [status, id(params.id), status],
    );
    check(r.affectedRows, "Already reviewed", 409);
    return { status };
  };
exports.approve = decide("approved");
exports.reject = decide("rejected");
exports.tickets = () =>
  query(
    "SELECT t.*,u.phone FROM support_tickets t JOIN users u ON t.user_id=u.id ORDER BY t.id DESC",
  );
exports.close = async ({ params }) => {
  const r = await query(
    "UPDATE support_tickets SET status='closed' WHERE id=?",
    [id(params.id)],
  );
  check(r.affectedRows, "Ticket not found", 404);
  return { status: "closed" };
};
