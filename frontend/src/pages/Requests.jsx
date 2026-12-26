import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { modes, StatusBadge, date, useAction, useData } from "../components/ui";
import api from "../api/axios";
function RequestCard({ r, mentor, reload }) {
  const a = useAction();
  return (
    <article className="card stack">
      <div className="spread">
        <h3>
          {mentor
            ? "Parent #" + r.parent_id
            : r.name || "Mentor #" + r.mentor_id}
        </h3>
        <StatusBadge value={r.status} />
      </div>
      <strong>{r.subjects}</strong>
      <div>
        {modes[r.mode]} {r.area && " · " + r.area}
      </div>
      <small>{date(r.created_at)}</small>
      {mentor && r.status === "pending" && (
        <div className="row">
          {["Accept", "Reject"].map((x) => (
            <button
              disabled={a.busy}
              key={x}
              className={x === "Reject" ? "outline" : ""}
              onClick={() =>
                a.run(async () => {
                  await api.patch("/requests/" + r.id + "/" + x.toLowerCase());
                  reload();
                })
              }
            >
              {x}
            </button>
          ))}
        </div>
      )}
      {r.status === "accepted" && (
        <div className="row">
          {["Chat", "Video call", "Plan demo class"].map((x, i) => (
            <Link
              key={x}
              className={"btn " + (i ? "outline" : "")}
              to={"/chat/" + r.id + ["", "#video", "#demo"][i]}
            >
              {x}
            </Link>
          ))}
        </div>
      )}
      {a.feedback}
    </article>
  );
}
export default function Requests({ home = false }) {
  const mentor = useAuth().user.role === "mentor",
    list = useData(mentor ? "/mentor/requests" : "/requests/mine"),
    profile = useData(mentor ? "/mentor/profile" : null),
    a = useAction();
  const on = !!profile.data?.is_available;
  return (
    <main className="stack">
      <div className="spread">
        <h2>
          {home
            ? "Welcome" + (profile.data?.name ? ", " + profile.data.name : "")
            : mentor
              ? "Mentor Dashboard"
              : "My Requests"}
        </h2>
        <button
          className="outline"
          onClick={() => {
            list.reload();
            profile.reload();
          }}
        >
          Refresh
        </button>
      </div>
      {mentor && (
        <>
          {profile.state}
          <article className="card stack">
            <div className="spread">
              <strong>Availability · {on ? "On" : "Off"}</strong>
              {!home && (
                <button
                  role="switch"
                  aria-checked={on}
                  disabled={!profile.data || a.busy}
                  onClick={() =>
                    a.run(async () => {
                      await api.patch("/mentor/availability", {
                        is_available: !on,
                      });
                      profile.reload();
                    })
                  }
                >
                  Switch {on ? "off" : "on"}
                </button>
              )}
            </div>
            <div>
              {list.data?.filter((r) => r.status === "pending").length ?? "…"}{" "}
              pending requests
            </div>
            {a.feedback}
            <div className="row">
              {home && (
                <Link className="btn" to="/mentor/dashboard">
                  Open dashboard
                </Link>
              )}
              <Link className="textlink" to="/mentor/profile">
                Edit profile
              </Link>
            </div>
          </article>
        </>
      )}
      {list.state}
      {!home &&
        list.data &&
        (list.data.length ? (
          list.data.map((r) => (
            <RequestCard
              key={r.id}
              r={r}
              mentor={mentor}
              reload={list.reload}
            />
          ))
        ) : (
          <p>No requests yet.</p>
        ))}
    </main>
  );
}
