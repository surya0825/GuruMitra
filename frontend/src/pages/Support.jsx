import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { date, StatusBadge, useAction, useData } from "../components/ui";
import api from "../api/axios";
export const types = {
  query: "Queries and Support / Contact GuruMitra",
  find_mentor_help: "How to Find a Good Mentor?",
  complaint: "Report a problem",
};
export function TicketForm({ type, requestId, reload }) {
  const [message, set] = useState(""),
    a = useAction();
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        a.run(async () => {
          await api.post("/support", { type, message, requestId });
          set("");
          reload?.();
        }, "Ticket sent to GuruMitra");
      }}
    >
      <label>
        {types[type]}
        <textarea
          required
          maxLength={2000}
          placeholder="How can we help?"
          value={message}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {a.feedback}
      <button disabled={a.busy}>Submit ticket</button>
    </form>
  );
}
export function Ticket({ t, reload }) {
  const a = useAction();
  return (
    <article className="card stack">
      <div className="spread">
        <strong>{types[t.type]}</strong>
        <StatusBadge value={t.status} />
      </div>
      <small>
        {t.phone && t.phone + " · "}
        {date(t.created_at)}
      </small>
      <div>{t.message}</div>
      {reload && t.status === "open" && (
        <button
          disabled={a.busy}
          onClick={() =>
            a.run(async () => {
              await api.patch("/admin/support/" + t.id + "/close");
              reload();
            })
          }
        >
          Close ticket
        </button>
      )}
      {a.feedback}
    </article>
  );
}
export default function Support() {
  const [type, select] = useState("query"),
    tickets = useData("/support/mine"),
    { user } = useAuth();
  return (
    <main className="stack">
      <h2>Support</h2>
      <div className="row">
        {(user.role === "parent"
          ? ["query", "find_mentor_help"]
          : ["query"]
        ).map((k) => (
          <button
            key={k}
            className={type === k ? "dark" : "outline"}
            onClick={() => select(k)}
          >
            {types[k]}
          </button>
        ))}
      </div>
      <article className="card">
        <TicketForm key={type} type={type} reload={tickets.reload} />
      </article>
      <h3>My tickets</h3>
      {tickets.state}
      {tickets.data?.length === 0 && "No tickets yet."}
      {tickets.data?.map((t) => (
        <Ticket key={t.id} t={t} />
      ))}
    </main>
  );
}
