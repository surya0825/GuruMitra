import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Formats } from "./Landing";
import {
  Checks,
  modes,
  useData,
  useAction,
  StatusBadge,
} from "../components/ui";
import api from "../api/axios";
export function Parent() {
  return (
    <main>
      <h2>Find a mentor</h2>
      <p>Choose how you’d like your child to learn.</p>
      {Object.hasOwn(modes, sessionStorage.mode) && (
        <Link
          className="textlink"
          to={"/parent/search?mode=" + sessionStorage.mode}
        >
          Continue with {modes[sessionStorage.mode]}
        </Link>
      )}
      <Formats parent />
    </main>
  );
}
function MentorCard({ p, criteria }) {
  const a = useAction(),
    [status, set] = useState(p.request_status);
  return (
    <article className="card stack">
      <div className="spread">
        <h3>{p.name || "Mentor #" + p.id}</h3>
        <StatusBadge
          value={
            "Teaches " +
            p.matched_subjects +
            " of " +
            p.total_requested +
            " subjects"
          }
        />
      </div>
      <div>
        {p.area || "Online"} · {p.modes.map((m) => modes[m]).join(" / ")}
      </div>
      <div className="row">
        {p.subjects.map((s) => (
          <span key={s.id} className={s.requested ? "badge" : "chip"}>
            {s.name}
          </span>
        ))}
      </div>
      {a.feedback}
      <button
        disabled={a.busy || !!status}
        onClick={() =>
          a.run(async () => {
            await api.post("/requests", { ...criteria, mentor_id: p.id });
            set("pending");
          })
        }
      >
        {status ? "Request " + status : "Send request"}
      </button>
    </article>
  );
}
export function SearchForm({ mode }) {
  const [area, location] = useState(""),
    [subjects, pick] = useState([]),
    [result, show] = useState(null),
    a = useAction(),
    subs = useData("/subjects");
  function search(e) {
    e.preventDefault();
    show(null);
    a.run(async () => {
      if (!subjects.length) throw Error("Choose at least one subject");
      const data = await api.get("/search", {
        params: { mode, area, subjects: subjects.join(",") },
      });
      show({ data, criteria: { mode, area, subjects } });
    });
  }
  return (
    <main>
      <Link to="/parent" className="textlink">
        ← Tuition modes
      </Link>
      <h2>{modes[mode]}</h2>
      <form className="card stack" onSubmit={search}>
        {mode !== "online" && (
          <label>
            Area or city
            <input
              required
              maxLength={100}
              placeholder="Kurnool · No street address"
              value={area}
              onChange={(e) => {
                location(e.target.value);
                show(null);
              }}
            />
          </label>
        )}
        {subs.state}
        <Checks
          title="Subjects"
          items={subs.data || []}
          value={subjects}
          change={(v) => {
            pick(v);
            show(null);
          }}
        />
        {a.feedback}
        <button disabled={a.busy}>Find mentors</button>
      </form>
      {result && (
        <>
          <h3>
            {result.data.length
              ? "Best matches first"
              : "No available matches. Try another area or mode."}
          </h3>
          <div className="stack">
            {result.data.map((p) => (
              <MentorCard key={p.id} p={p} criteria={result.criteria} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
export function Search() {
  const [params] = useSearchParams(),
    mode = params.get("mode");
  return Object.hasOwn(modes, mode) ? (
    <SearchForm key={mode} mode={mode} />
  ) : (
    <Parent />
  );
}
