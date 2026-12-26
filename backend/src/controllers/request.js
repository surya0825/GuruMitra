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
  const c = criteria(body),
    mentor = id(body.mentor_id);
  return transaction(async (db) => {
    const [p] = await query(
      profileSQL +
        " WHERE u.id=? AND u.role='mentor' AND u.status='approved' FOR UPDATE",
      [mentor],
      db,
    );
    check(
      p && require("./search").score(p, c),
      "This mentor is no longer a match",
    );
    const old = await query(
      "SELECT id FROM tuition_requests WHERE parent_id=? AND mentor_id=? AND mode=? AND status!='rejected' FOR UPDATE",
      [user.id, mentor, c.mode],
      db,
    );
    check(!old.length, "Request already sent", 409);
    const r = await query(
      "INSERT INTO tuition_requests(parent_id,mentor_id,mode,area) VALUES(?,?,?,?)",
      [user.id, mentor, c.mode, c.area],
      db,
    );
    for (const s of c.subjects)
      await query(
        "INSERT INTO request_subjects VALUES(?,?)",
        [r.insertId, s],
        db,
      );
    return { id: r.insertId, status: "pending" };
  });
};
exports.mine = ({ user }) =>
  query(
    `SELECT r.*,p.name,(SELECT GROUP_CONCAT(s.name SEPARATOR ', ') FROM request_subjects rs JOIN subjects s ON s.id=rs.subject_id WHERE rs.request_id=r.id) subjects FROM tuition_requests r JOIN mentor_profiles p ON p.user_id=r.mentor_id WHERE (?='parent' AND r.parent_id=?) OR (?='mentor' AND r.mentor_id=?) ORDER BY r.id DESC`,
    [user.role, user.id, user.role, user.id],
  );
const decide =
  (status) =>
  async ({ params, user }) => {
    const r = await query(
      "UPDATE tuition_requests SET status=? WHERE id=? AND mentor_id=? AND status='pending'",
      [status, id(params.id), user.id],
    );
    check(r.affectedRows, "No pending request for this mentor", 403);
    return { status };
  };
exports.accept = decide("accepted");
exports.reject = decide("rejected");
