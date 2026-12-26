import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import { io } from "socket.io-client";
import { date, StatusBadge, useAction, useData } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import VideoCall from "../components/VideoCall";
import { TicketForm } from "./Support";
import api from "../api/axios";
function DemoPanel({ id }) {
  const demos = useData("/requests/" + id + "/demos"),
    a = useAction(),
    [time, set] = useState("");
  return (
    <article className="card stack" id="demo">
      <h3>Plan demo class</h3>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          a.run(async () => {
            await api.post("/requests/" + id + "/demo", {
              scheduled_at: new Date(time).toISOString(),
            });
            set("");
            demos.reload();
          });
        }}
      >
        <label>
          Your local date and time
          <input
            required
            type="datetime-local"
            value={time}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button disabled={a.busy}>Schedule demo</button>
      </form>
      {a.feedback}
      {demos.state}
      {demos.data?.map((d) => (
        <div className="stack" key={d.id}>
          <div>
            {date(d.scheduled_at)} · {d.type} <StatusBadge value={d.status} />
          </div>
          {d.status === "planned" && (
            <div className="row">
              {["done", "cancelled"].map((status) => (
                <button
                  key={status}
                  disabled={a.busy}
                  className="outline"
                  onClick={() =>
                    a.run(async () => {
                      await api.patch("/demos/" + d.id, { status });
                      demos.reload();
                    })
                  }
                >
                  {status === "done" ? "Mark done" : "Cancel"}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <small>
        Discuss fees and your regular schedule directly after the demo.
      </small>
    </article>
  );
}
function ChatBox({ id }) {
  const { user } = useAuth(),
    [messages, show] = useState([]),
    [body, set] = useState(""),
    [ready, connect] = useState(false),
    [error, fail] = useState(""),
    box = useRef(),
    { hash } = useLocation();
  const socket = useMemo(
    () =>
      io(
        import.meta.env.VITE_SOCKET_URL ||
          (import.meta.env.PROD
            ? window.location.origin
            : "http://localhost:5000"),
        {
          autoConnect: false,
          auth: { token: localStorage.token },
        },
      ),
    [id],
  );
  useEffect(() => {
    let active = true;
    function merge(items) {
      show((old) =>
        Array.from(
          new Map([...old, ...items].map((m) => [m.id, m])).values(),
        ).sort((a, b) => a.id - b.id),
      );
    }
    socket.on("new_message", (m) => merge([m]));
    socket.on("connect", () =>
      socket.emit("join_room", { requestId: id }, async (r) => {
        if (!r.ok) return fail(r.message);
        try {
          const data = await api.get("/chat/" + id);
          if (active) {
            merge(data);
            connect(true);
            fail("");
          }
        } catch (e) {
          fail(e.message);
        }
      }),
    );
    socket.on("connect_error", (e) => fail(e.message));
    socket.on("disconnect", () => connect(false));
    socket.connect();
    return () => {
      active = false;
      socket.off();
      socket.disconnect();
    };
  }, [socket, id]);
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight;
  }, [messages]);
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [ready, hash]);
  return (
    <main className="stack">
      <h2>Private chat · #{id}</h2>
      {error && (
        <div className="error">
          {error} <button onClick={() => location.reload()}>Retry</button>
        </div>
      )}
      {!ready && !error && "Connecting…"}
      {ready && <VideoCall socket={socket} requestId={id} ready={ready} />}
      <article className="card stack">
        <div className="history" ref={box}>
          {!messages.length && ready && "Start your conversation here."}
          {messages.map((m) => (
            <div key={m.id} className={m.sender_id === user.id ? "mine" : ""}>
              {m.body}
              <small>{date(m.created_at)}</small>
            </div>
          ))}
        </div>
        <form
          className="compose"
          onSubmit={(e) => {
            e.preventDefault();
            if (body.trim())
              socket
                .timeout(8000)
                .emit("send_message", { requestId: id, body }, (err, r) => {
                  if (err || !r.ok)
                    fail(r?.message || "Check the chat before retrying.");
                  else {
                    set((v) => (v === body ? "" : v));
                    fail("");
                  }
                });
          }}
        >
          <input
            required
            maxLength={1000}
            aria-label="Message"
            placeholder="Write a message…"
            value={body}
            onChange={(e) => set(e.target.value)}
          />
          <button disabled={!ready}>Send</button>
        </form>
        <small>Keep phone numbers and home addresses private.</small>
      </article>
      {ready && (
        <>
          <DemoPanel id={id} />
          <details>
            <summary>Report a problem</summary>
            <TicketForm type="complaint" requestId={id} />
          </details>
        </>
      )}
    </main>
  );
}
export default function Chat() {
  const { requestId } = useParams();
  return <ChatBox key={requestId} id={Number(requestId)} />;
}
