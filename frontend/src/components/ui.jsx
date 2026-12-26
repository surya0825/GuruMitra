import { useState, useEffect } from "react";
import api from "../api/axios";
import { Home, MonitorPlay, Users, School } from "lucide-react";
export const modes = {
  offline: "One-to-One Offline",
  online: "One-to-One Online",
  group: "Group Tuition",
};
export const choices = Object.entries(modes).map(([id, name]) => ({
  id,
  name,
}));
export const formats = [
  [
    Home,
    "At your home",
    "Individual lessons at home with a mentor from your area.",
  ],
  [
    MonitorPlay,
    "Online",
    "Personal attention through live, one-to-one video lessons.",
  ],
  [
    Users,
    "In a small group",
    "Learn alongside other students at the mentor’s location.",
  ],
  [School, "Search Near Coaching Centers", "Coming soon"],
];
export const date = (x) =>
  new Date(x).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export function StatusBadge({ value }) {
  return <span className="badge">{value}</span>;
}
export function useAction() {
  const [busy, set] = useState(false),
    [error, fail] = useState(""),
    [notice, tell] = useState("");
  async function run(fn, msg = "") {
    if (busy) return;
    set(true);
    fail("");
    tell("");
    try {
      await fn();
      tell(msg);
    } catch (e) {
      fail(e.message);
    } finally {
      set(false);
    }
  }
  return {
    run,
    busy,
    feedback: (
      <div aria-live="polite">
        {busy ? (
          "Please wait…"
        ) : error ? (
          <p className="error">{error}</p>
        ) : (
          notice && <p className="badge">{notice}</p>
        )}
      </div>
    ),
  };
}
export function useData(path) {
  const [data, set] = useState(null),
    [error, fail] = useState(""),
    [n, inc] = useState(0);
  const reload = () => inc((v) => v + 1);
  useEffect(() => {
    let active = true;
    fail("");
    if (path)
      api
        .get(path)
        .then((d) => active && set(d))
        .catch((e) => active && fail(e.message));
    return () => {
      active = false;
    };
  }, [path, n]);
  return {
    data,
    reload,
    set,
    state: error ? (
      <p className="error">
        {error} <button onClick={reload}>Retry</button>
      </p>
    ) : path && !data ? (
      <p>Loading…</p>
    ) : null,
  };
}
export function Checks({ title, items, value, change }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="row">
        {items.map(({ id, name }) => (
          <label key={id} className="chip">
            <input
              type="checkbox"
              checked={value.includes(id)}
              onChange={(e) =>
                change(
                  e.target.checked
                    ? [...value, id]
                    : value.filter((x) => x !== id),
                )
              }
            />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function ProfileFields({ form, set }) {
  return (
    <>
      <label>
        Name
        <input
          maxLength="100"
          value={form.name || ""}
          onChange={(e) => set({ ...form, name: e.target.value })}
        />
      </label>
      <label>
        Area or city
        <input
          placeholder="Kurnool"
          maxLength="100"
          value={form.area || ""}
          onChange={(e) => set({ ...form, area: e.target.value })}
        />
      </label>
      <small>
        Use a general area only. Both fields are required for in-person
        availability.
      </small>
    </>
  );
}
