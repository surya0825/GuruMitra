import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, GraduationCap } from "lucide-react";
import { formats, choices } from "../components/ui";
export function Formats({ parent = false }) {
  return (
    <div className={"grid " + (parent ? "four" : "")}>
      {formats.slice(0, parent ? 4 : 3).map(([Icon, title, desc], i) => {
        const mode = choices[i];
        return mode ? (
          <Link
            key={i}
            className="card format"
            to={
              parent
                ? "/parent/search?mode=" + mode.id
                : "/register?role=parent&mode=" + mode.id
            }
          >
            <div className="spread">
              <i>
                <Icon />
              </i>
              <ArrowRight />
            </div>
            <h3>{mode.name}</h3>
            {i === 2 && <small>One-to-Many Offline</small>}
            <p>{desc}</p>
          </Link>
        ) : (
          <article className="card disabled" aria-disabled="true" key={i}>
            <i>
              <Icon />
            </i>
            <h3>{title}</h3>
            <span className="badge">{desc}</span>
          </article>
        );
      })}
    </div>
  );
}
export default function Landing() {
  return (
    <>
      <main className="hero">
        <div>
          <div className="eyebrow">
            <span />
            PERSONALIZED TUITION
          </div>
          <h1>
            Find the right
            <br />
            <em>mentor</em> for
            <br />
            your child.
          </h1>
          <p>
            Connect with verified B.Tech student mentors for one-to-one lessons
            online or at home, or join a local tuition group.
          </p>
          <div className="row">
            <Link className="btn" to="/register?role=parent">
              Find a mentor <ArrowRight />
            </Link>
            <Link className="btn outline" to="/register?role=mentor">
              <GraduationCap /> Become a mentor
            </Link>
          </div>
        </div>
        <div className="photo">
          <img
            src="/mentor.png"
            alt="A mentor helping a student work through a lesson"
          />
          <div className="seal">
            <BadgeCheck /> Verified mentors
          </div>
          <svg
            className="rays"
            viewBox="0 0 70 70"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="M13 39 3 15M29 31 35 3M43 42 65 25" />
          </svg>
        </div>
      </main>
      <div className="band" id="tuition">
        <section>
          <div className="eyebrow">
            <span />
            TUITION MODES
          </div>
          <h2>How does your child learn best?</h2>
          <Formats />
        </section>
      </div>
      <section id="how">
        <h2>How it works</h2>
        <div className="grid">
          {[
            [
              "Create an account",
              "Register with your phone number. Our team will call to verify your account.",
            ],
            [
              "Find a match",
              "Choose a tuition mode and subjects. For in-person classes, add your area to find nearby mentors.",
            ],
            [
              "Meet your mentor",
              "Once a mentor accepts, chat or video call to plan a demo and discuss fees.",
            ],
          ].map(([title, body], i) => (
            <div key={i}>
              <strong className="badge">0{i + 1}</strong>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="faq">
        <h2>Frequently asked questions</h2>
        {[
          [
            "Who can teach on GuruMitra?",
            "B.Tech students can register as mentors. A team member calls each applicant before approval.",
          ],
          [
            "Can I try a class first?",
            "Yes. Open an accepted request to plan an online or in-person demo.",
          ],
          [
            "How do I pay for lessons?",
            "You agree on fees and scheduling directly with your mentor. GuruMitra does not collect payments.",
          ],
          [
            "Can mentors see my phone number?",
            "No. Your number is used for login and admin verification. Keep contact details and exact addresses out of messages.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>GuruMitra · Personal tuition</footer>
    </>
  );
}
