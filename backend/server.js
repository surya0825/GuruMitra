require("dotenv").config();
const e = process.env;
if (
  !e.JWT_SECRET ||
  e.JWT_SECRET.length < 32 ||
  e.JWT_SECRET.startsWith("change_this") ||
  !e.CLIENT_URL
)
  throw Error(
    "Set CLIENT_URL and a random JWT_SECRET of at least 32 characters",
  );
const app = require("express")(),
  server = require("http").createServer(app);
const cors = { origin: e.CLIENT_URL };
app.use(require("cors")(cors), require("express").json({ limit: "20kb" }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
for (const name of [
  "auth",
  "subjects",
  "admin",
  "mentor",
  "search",
  "request",
  "chat",
  "demo",
  "support",
])
  app.use("/api", require("./src/routes/" + name));
app.get("/api/ready", async (req, res) => {
  try {
    await require("./src/config/db").query("SELECT id FROM subjects LIMIT 1");
    res.json({ status: "ready" });
  } catch {
    res.status(503).json({ message: "Database unavailable" });
  }
});
if (e.SERVE_UI === "true") {
  const path = require("node:path");
  const dist = path.join(__dirname, "../frontend/dist");
  app.use(require("express").static(dist));
  app.get(/^(?!\/api(?:\/|$)).*/, (req, res) =>
    res.sendFile(path.join(dist, "index.html")),
  );
}
app.use((req, res) => res.status(404).json({ message: "Not found" }));
app.use(require("./src/middleware/errorHandler").errorHandler);
const io = new (require("socket.io").Server)(server, {
  cors,
  allowRequest: (req, cb) =>
    cb(null, !req.headers.origin || req.headers.origin === e.CLIENT_URL),
});
require("./src/sockets/chatSocket")(io);
server.listen(e.PORT || 5000, () =>
  console.log("GuruMitra API listening on", server.address().port),
);
