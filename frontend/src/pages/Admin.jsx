import { useState } from "react";
import { date, StatusBadge, useAction, useData } from "../components/ui";
import { Ticket } from "./Support";
import api from "../api/axios";
export default function Admin() {
  const [tab, select] = useState(0),
    [q, search] = useState(""),
    [role, filter] = useState(""),
    a = useAction();
  const list = useData(
    tab === 2
      ? "/admin/support"
      : "/admin/users?" +
          new URLSearchParams({ role, q, status: tab ? "" : "pending" }),
  );
  return (
    <main className="stack">
      <h2>Administration</h2>
      <div className="row">
        {["Verification queue", "All users", "Support tickets"].map((x, i) => (
          <button
            key={i}
            className={i === tab ? "dark" : "outline"}
            onClick={() => {
              select(i);
              filter("");
              search("");
            }}
          >
            {x}
          </button>
        ))}
        <button className="outline" onClick={list.reload}>
          Refresh
        </button>
      </div>
      {list.state}
      {a.feedback}
      {tab === 2 ? (
        list.data
          ?.filter((t) => t.type)
          .map((t) => <Ticket key={t.id} t={t} reload={list.reload} />)
      ) : (
        <>
          <div className="row">
            <label>
              Role
              <select value={role} onChange={(e) => filter(e.target.value)}>
                <option value="">All roles</option>
                <option>parent</option>
                <option>mentor</option>
                {tab === 1 && <option>admin</option>}
              </select>
            </label>
            <label>
              Search phone
              <input
                value={q}
                maxLength={10}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          <div className="table">
            <table>
              <thead>
                <tr>
                  {[
                    "Phone",
                    "Role",
                    "Profile",
                    "Joined",
                    "Status",
                    "Review",
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.data
                  ?.filter((u) => u.role)
                  .map((u) => (
                    <tr key={u.id}>
                      <td>{u.phone}</td>
                      <td>{u.role}</td>
                      <td>
                        {[u.name, u.area, u.modes, u.subjects]
                          .filter(Boolean)
                          .join(" · ")}
                      </td>
                      <td>{date(u.created_at)}</td>
                      <td>
                        <StatusBadge value={u.status} />
                      </td>
                      <td>
                        {u.status !== "approved" &&
                          (u.status === "pending"
                            ? ["Approve", "Reject"]
                            : ["Approve"]
                          ).map((x) => (
                            <button
                              disabled={a.busy}
                              key={x}
                              className={x === "Reject" ? "outline" : ""}
                              onClick={() =>
                                a.run(async () => {
                                  await api.patch(
                                    "/admin/users/" +
                                      u.id +
                                      "/" +
                                      x.toLowerCase(),
                                  );
                                  list.reload();
                                })
                              }
                            >
                              {x}
                            </button>
                          ))}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {list.data?.length === 0 && "Nothing here yet."}
    </main>
  );
}
