module.exports = (socket, listen) => {
  for (const event of [
    "call_offer",
    "call_answer",
    "ice_candidate",
    "call_end",
  ]) {
    listen(event, ({ data }, r, room, uid) => {
      const destination =
        room + "-" + (uid === r.parent_id ? r.mentor_id : r.parent_id);
      socket.to(destination).emit(event, { requestId: r.id, data });
      if (event === "call_end") socket.peer = null;
      else socket.peer = { destination, requestId: r.id };
    });
  }
  socket.on("disconnecting", () => {
    if (socket.peer)
      socket
        .to(socket.peer.destination)
        .emit("call_end", { requestId: socket.peer.requestId });
  });
};
