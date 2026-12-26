import {
  Checks,
  choices,
  ProfileFields,
  useAction,
  useData,
} from "../components/ui";
import api from "../api/axios";
export default function Profile() {
  const { data: form, set, state } = useData("/mentor/profile"),
    subs = useData("/subjects"),
    a = useAction();
  return (
    <main className="narrow">
      <h2>Mentor profile</h2>
      {state}
      {subs.state}
      {form && (
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            a.run(async () => {
              if (!form.subjects.length || !form.modes.length)
                throw Error("Select modes and subjects");
              set(await api.put("/mentor/profile", form));
            }, "Profile updated");
          }}
        >
          <ProfileFields form={form} set={set} />
          <Checks
            title="Tuition modes"
            items={choices}
            value={form.modes}
            change={(modes) => set({ ...form, modes })}
          />
          <Checks
            title="Subjects"
            items={subs.data || []}
            value={form.subjects}
            change={(subjects) => set({ ...form, subjects })}
          />
          {a.feedback}
          <button disabled={a.busy}>Save profile</button>
        </form>
      )}
    </main>
  );
}
