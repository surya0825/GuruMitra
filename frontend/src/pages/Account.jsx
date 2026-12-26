import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Checks,
  ProfileFields,
  choices,
  useData,
  useAction,
  modes,
} from "../components/ui";
import api from "../api/axios";
export function Account({ register = false }) {
  const [params] = useSearchParams(),
    { login } = useAuth(),
    a = useAction();
  const [form, set] = useState({
    role: params.get("role") === "mentor" ? "mentor" : "parent",
    phone: "",
    password: "",
    subjects: [],
    modes: [],
  });
  const [next, step] = useState(false);
  const mentor = register && form.role === "mentor",
    first = mentor && !next;
  const subs = useData(mentor && next ? "/subjects" : null);
  function submit(e) {
    e.preventDefault();
    a.run(async () => {
      if (first) {
        if (!form.modes.length) throw Error("Choose at least one tuition mode");
        step(true);
        return;
      }
      const credentials = { phone: form.phone, password: form.password };
      if (register) {
        if (mentor && !form.subjects.length) throw Error("Select a subject");
        await api.post(
          "/auth/register",
          mentor ? form : { ...credentials, role: "parent" },
        );
        if (!mentor && Object.hasOwn(modes, params.get("mode")))
          sessionStorage.mode = params.get("mode");
      }
      await login(credentials);
    });
  }
  return (
    <main className="narrow">
      <form className="card stack" onSubmit={submit}>
        <h2>{register ? "Create an account" : "Welcome back"}</h2>
        {register && (
          <div className="row">
            {["parent", "mentor"].map((role) => (
              <button
                type="button"
                key={role}
                className={role === form.role ? "dark" : "outline"}
                onClick={() => {
                  set({ ...form, role });
                  step(false);
                }}
              >
                I’m a {role}
              </button>
            ))}
          </div>
        )}
        {mentor && <strong>Step {first ? 1 : 2} of 2</strong>}
        {first ? (
          <Checks
            title="Which modes do you offer?"
            items={choices}
            value={form.modes}
            change={(modes) => set({ ...form, modes })}
          />
        ) : (
          <>
            <label>
              Phone number
              <input
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel"
                placeholder="10 digits"
                value={form.phone}
                onChange={(e) => set({ ...form, phone: e.target.value })}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={6}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder="At least 6 characters"
                value={form.password}
                onChange={(e) => set({ ...form, password: e.target.value })}
              />
            </label>
            {mentor && (
              <>
                {subs.state}
                <Checks
                  title="Subjects you teach"
                  items={subs.data || []}
                  value={form.subjects}
                  change={(subjects) => set({ ...form, subjects })}
                />
                <ProfileFields form={form} set={set} />
                <button
                  type="button"
                  className="outline"
                  onClick={() => step(false)}
                >
                  Back to modes
                </button>
              </>
            )}
          </>
        )}
        {a.feedback}
        <button disabled={a.busy}>
          {first ? "Continue" : register ? "Register" : "Log in"}
        </button>
        <Link className="textlink" to={register ? "/login" : "/register"}>
          {register
            ? "Already registered? Log in"
            : "New here? Create an account"}
        </Link>
      </form>
    </main>
  );
}
export function Verification() {
  const { user, refresh } = useAuth(),
    a = useAction(),
    pending = user.status === "pending";
  return (
    <main className="narrow">
      <article className="card stack">
        <h2>
          {pending
            ? "Verification in Process"
            : "Your account was not approved"}
        </h2>
        <p>
          {pending
            ? "The GuruMitra team will call you to verify your account. Check back after the call."
            : "Contact our support team for assistance."}
        </p>
        <button
          disabled={a.busy}
          onClick={() => a.run(refresh, "Status checked. No changes yet.")}
        >
          Check status
        </button>
        {a.feedback}
        <Link className="textlink" to="/support">
          Contact support
        </Link>
      </article>
    </main>
  );
}
