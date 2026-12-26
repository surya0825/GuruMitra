const { identify } = require("../middleware/authMiddleware");
const { accepted, query, check, clean } = require("../common");
module.exports = (io) => {
  io.use(async (socket, next) => {
    try {
      socket.user = await identify(socket.handshake.auth.token);
      next();
    } catch {
      next(Error("Please sign in again"));
    }
  });
  io.on("connection", (socket) => {
    function listen(event, handler) {
      socket.on(event, async (payload, ack) => {
        const respond = typeof ack === "function" ? ack : () => {};
        try {
          const u = await identify(socket.handshake.auth.token);
          check(u.status === "approved", "Verification required");
          const r = await accepted(u.id, payload.requestId),
            room = "request-" + r.id;
          check(
            event === "join_room" || socket.rooms.has(room),
            "Join the chat first",
          );
          await handler(payload, r, room, u.id);
          respond({ ok: true });
        } catch (e) {
          respond({
            message: e.handled ? e.message : "Unable to complete action",
          });
        }
      });
    }
    listen("join_room", async (_, r, room, id) => {
      await socket.join(room);
      await socket.join(room + "-" + id);
    });
    listen("send_message", async (data, r, room, uid) => {
      const body = clean(data.body, 1000);
      check(body, "Enter a message");
      check(
        !/\d(?:[\s()+.-]*\d){9}/.test(body),
        "Please keep phone numbers private",
      );
      const result = await query(
        "INSERT INTO messages(request_id,sender_id,body) VALUES(?,?,?)",
        [r.id, uid, body],
      );
      const [msg] = await query("SELECT * FROM messages WHERE id=?", [
        result.insertId,
      ]);
      io.to(room).emit("new_message", msg);
    });
    require("./signaling")(socket, listen);
  });
};
