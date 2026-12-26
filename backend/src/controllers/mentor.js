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
exports.profile = async ({ user }) =>
  unpack((await query(profileSQL + " WHERE u.id=?", [user.id]))[0]);
exports.update = async (req) => {
  await transaction((db) => saveProfile(db, req.user.id, req.body));
  return exports.profile(req);
};
exports.availability = async ({ user, body: { is_available: on } }) => {
  check(typeof on === "boolean");
  return transaction(async (db) => {
    const [p] = await query(
      "SELECT name,area FROM mentor_profiles WHERE user_id=? FOR UPDATE",
      [user.id],
      db,
    );
    const ms = await query(
      "SELECT mode FROM mentor_modes WHERE mentor_id=? AND mode!='online'",
      [user.id],
      db,
    );
    check(
      !on || !ms.length || (p.name && p.area),
      "Add your name and area in Profile first",
    );
    await query(
      "UPDATE mentor_profiles SET is_available=? WHERE user_id=?",
      [on, user.id],
      db,
    );
    return { is_available: on };
  });
};
exports.incoming = require("./request").mine;
