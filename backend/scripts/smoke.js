// Run against an isolated local test database. Creates accounts and test records.
require("dotenv").config();
const assert = require("node:assert/strict");
const base = "http://localhost:" + (process.env.PORT || 5000) + "/api";
async function call(
  path,
  token,
  body,
  method = body ? "POST" : "GET",
  expected = 200,
) {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body && JSON.stringify(body),
  });
  const result = await response.json();
  assert.equal(
    response.status,
    expected,
    path + " " + response.status + " " + (result.message || ""),
  );
  return result;
}
async function main() {
  const [, , phone, password] = process.argv;
  const admin = (await call("/auth/login", null, { phone, password })).token;
  const accounts = [];
  for (const role of ["parent", "mentor", "parent"]) {
    const creds = {
      phone: String(8000000000 + require("crypto").randomInt(100000000)),
      password: require("crypto").randomUUID(),
    };
    const { id } = await call("/auth/register", null, {
      ...creds,
      role,
      modes: ["offline", "online"],
      subjects: [1, 2],
    });
    const { token, user } = await call("/auth/login", null, creds);
    assert.equal(user.status, "pending");
    await call("/search?mode=online&subjects=1", token, null, "GET", 403);
    await call("/support", token, { type: "query", message: "Smoke test" });
    if (role === "mentor") {
      await call("/admin/users/" + id + "/reject", admin, null, "PATCH");
      assert.equal((await call("/auth/me", token)).status, "rejected");
      await call("/mentor/profile", token, null, "GET", 403);
    }
    await call("/admin/users/" + id + "/approve", admin, null, "PATCH");
    assert.equal((await call("/auth/me", token)).status, "approved");
    accounts.push({ id, token });
  }
  const [{ token: p }, { token: m, id }, { token: other }] = accounts;
  await call("/mentor/profile", p, null, "GET", 403);
  await call("/requests/mine", m, null, "GET", 403);
  await call("/mentor/availability", m, { is_available: true }, "PATCH", 400);
  await call(
    "/mentor/profile",
    m,
    {
      name: "Test Mentor",
      area: "Kurnool",
      modes: ["offline", "online"],
      subjects: [1, 2],
    },
    "PUT",
  );
  const search = async () =>
    (await call("/search?mode=offline&area=kurnool&subjects=1,2", p)).find(
      (x) => x.id === id,
    );
  assert.equal(await search(), undefined);
  await call("/mentor/availability", m, { is_available: true }, "PATCH");
  const result = await search();
  assert.equal(result.matched_subjects, 2);
  assert.ok(!("phone" in result));
  const data = {
    mentor_id: id,
    mode: "offline",
    area: "Kurnool",
    subjects: [1, 2],
  };
  const online = await call("/search?mode=online&area=Delhi&subjects=1", p);
  assert(online.some((x) => x.id === id));
  const rejected = await call("/requests", p, data);
  await call("/requests/" + rejected.id + "/reject", m, null, "PATCH");
  await call("/chat/" + rejected.id, p, null, "GET", 403);
  const r = await call("/requests", p, data);
  await call("/requests", p, data, "POST", 409);
  await call("/chat/" + r.id, p, null, "GET", 403);
  await call("/requests/" + r.id + "/accept", m, null, "PATCH");
  await call("/chat/" + r.id, p);
  await call("/chat/" + r.id, other, null, "GET", 403);
  const demo = await call("/requests/" + r.id + "/demo", p, {
    scheduled_at: new Date(Date.now() + 86400000).toISOString(),
  });
  const demos = await call("/requests/" + r.id + "/demos", m);
  assert.equal(demos[0].type, "offline");
  await call("/demos/" + demo.id, m, { status: "cancelled" }, "PATCH");
  await call("/demos/" + demo.id, p, { status: "done" }, "PATCH", 409);
  await call("/mentor/availability", m, { is_available: false }, "PATCH");
  assert.equal(await search(), undefined);
  console.log("Smoke test passed");
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
