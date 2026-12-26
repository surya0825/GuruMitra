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
function score(row, c) {
  const p = unpack(row),
    area = p.area?.trim().toLowerCase() || "",
    target = c.area.toLowerCase();
  if (
    !p.is_available ||
    !p.modes.includes(c.mode) ||
    (target && (!area || (!area.includes(target) && !target.includes(area))))
  )
    return null;
  const count = p.subjects.filter((s) => c.subjects.includes(s)).length;
  if (!count) return null;
  return {
    ...p,
    matched_subjects: count,
    total_requested: c.subjects.length,
    exact: !!target && area === target,
  };
}
exports.score = score;
exports.search = async ({ query: q, user }) => {
  const c = criteria({ ...q, subjects: clean(q.subjects).split(",").map(id) });
  const rows = await query(
    profileSQL +
      ` WHERE u.role='mentor' AND u.status='approved' AND p.is_available=1
 AND EXISTS(SELECT 1 FROM mentor_modes m WHERE m.mentor_id=u.id AND m.mode=?)
 AND EXISTS(SELECT 1 FROM mentor_subjects s WHERE s.mentor_id=u.id AND FIND_IN_SET(s.subject_id,?))
 ORDER BY u.created_at,u.id`,
    [c.mode, c.subjects.join(",")],
  );
  const requests = await query(
    "SELECT mentor_id,status FROM tuition_requests WHERE parent_id=? AND mode=? AND status!='rejected'",
    [user.id, c.mode],
  );
  const statuses = new Map(requests.map((r) => [r.mentor_id, r.status]));
  const names = await query("SELECT * FROM subjects");
  return rows
    .map((r) => score(r, c))
    .filter(Boolean)
    .sort(
      (a, b) => b.matched_subjects - a.matched_subjects || b.exact - a.exact,
    )
    .map((p) => ({
      ...p,
      request_status: statuses.get(p.id),
      subjects: names
        .filter((s) => p.subjects.includes(s.id))
        .map((s) => ({ ...s, requested: c.subjects.includes(s.id) })),
    }));
};
