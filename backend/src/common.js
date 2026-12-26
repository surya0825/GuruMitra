const { query, transaction } = require("./config/db");
const { check } = require("./middleware/errorHandler");
const modes = ["offline", "online", "group"];
const clean = (s = "", max = 100) => {
  check(typeof s === "string" && s.trim().length <= max);
  return s.trim();
};
const field = (s) => {
  const v = clean(s);
  check(!/\d(?:[\s()+.-]*\d){9}/.test(v), "Please omit phone numbers");
  return v;
};
const id = (x) => {
  check(
    ["number", "string"].includes(typeof x) &&
      /^[1-9]\d{0,9}$/.test(x) &&
      +x <= 2147483647,
  );
  return +x;
};
function list(a, options) {
  check(
    Array.isArray(a) &&
      a.length &&
      a.length <= options.length &&
      new Set(a).size === a.length &&
      a.every((x) => options.includes(x)),
    "Select valid options",
  );
  return a;
}
const subjects = (a) => list(a, [1, 2, 3, 4, 5, 6, 7, 8]);
function criteria(b) {
  check(modes.includes(b.mode), "Choose a tuition mode");
  const area = b.mode === "online" ? "" : field(b.area);
  check(b.mode === "online" || area, "Enter your area");
  return { mode: b.mode, area, subjects: subjects(b.subjects) };
}
async function saveProfile(db, user, b, create = false) {
  const name = field(b.name),
    area = field(b.area),
    ms = list(b.modes, modes),
    ss = subjects(b.subjects);
  if (create)
    await query(
      "INSERT INTO mentor_profiles(user_id,name,area) VALUES(?,?,?)",
      [user, name, area],
      db,
    );
  else {
    const [old] = await query(
      "SELECT is_available FROM mentor_profiles WHERE user_id=? FOR UPDATE",
      [user],
      db,
    );
    check(
      !old.is_available || ms.every((m) => m === "online") || (name && area),
      "Enter a name and area or switch availability off first",
    );
    await query(
      "UPDATE mentor_profiles SET name=?,area=? WHERE user_id=?",
      [name, area, user],
      db,
    );
    await query("DELETE FROM mentor_modes WHERE mentor_id=?", [user], db);
    await query("DELETE FROM mentor_subjects WHERE mentor_id=?", [user], db);
  }
  for (const m of ms)
    await query("INSERT INTO mentor_modes VALUES(?,?)", [user, m], db);
  for (const s of ss)
    await query("INSERT INTO mentor_subjects VALUES(?,?)", [user, s], db);
}
const profileSQL = `SELECT u.id,p.name,p.area,p.is_available,
 (SELECT GROUP_CONCAT(mode) FROM mentor_modes WHERE mentor_id=u.id) modes,
 (SELECT GROUP_CONCAT(subject_id ORDER BY subject_id) FROM mentor_subjects WHERE mentor_id=u.id) subjects
 FROM users u JOIN mentor_profiles p ON p.user_id=u.id`;
function unpack(p) {
  return {
    ...p,
    modes: p.modes.split(","),
    subjects: p.subjects.split(",").map(Number),
  };
}
async function accepted(uid, rid) {
  const [r] = await query(
    "SELECT * FROM tuition_requests WHERE id=? AND status='accepted' AND (mentor_id=? OR parent_id=?)",
    [id(rid), uid, uid],
  );
  check(r, "Accepted request required", 403);
  return r;
}
module.exports = {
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
};
