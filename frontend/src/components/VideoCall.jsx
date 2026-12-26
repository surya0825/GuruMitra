import { useEffect, useRef, useState } from "react";
export default function VideoCall({ socket, requestId, ready }) {
  const local = useRef(),
    remote = useRef(),
    pc = useRef(null),
    queue = useRef([]),
    stream = useRef(),
    generation = useRef(0);
  const [status, set] = useState(""),
    [offer, ring] = useState(null),
    [mute, mic] = useState(false),
    [off, cam] = useState(false),
    [error, fail] = useState("");
  function signal(event, data) {
    socket.emit(event, { requestId, data }, (r) => {
      if (r?.message) fail(r.message);
    });
  }
  function end(notify = true) {
    generation.current++;
    if (notify && (pc.current || offer || stream.current || status))
      signal("call_end");
    pc.current?.close();
    pc.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (remote.current) remote.current.srcObject = null;
    if (local.current) local.current.srcObject = null;
    queue.current = [];
    ring(null);
    set("");
    mic(false);
    cam(false);
  }
  useEffect(() => {
    if (!status || status === "Connected" || status === "Opening camera…")
      return;
    const timeout = setTimeout(() => {
      end();
      fail(
        "Call timed out. Make sure both people have this chat open and try another network.",
      );
    }, 60000);
    return () => clearTimeout(timeout);
  }, [status]);
  async function description(d) {
    const peer = pc.current;
    await peer.setRemoteDescription(d);
    for (const c of queue.current.splice(0)) await peer.addIceCandidate(c);
  }
  async function start(incoming) {
    const g = ++generation.current;
    fail("");
    set("Opening camera…");
    ring(null);
    try {
      if (!navigator.mediaDevices) throw Error();
      const media = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      if (g !== generation.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      local.current.srcObject = media;
      const peer = (pc.current = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      }));
      peer.onicecandidate = (e) => {
        if (peer !== pc.current) return;
        if (e.candidate) signal("ice_candidate", e.candidate.toJSON());
      };
      peer.ontrack = (e) => {
        if (remote.current && peer === pc.current)
          remote.current.srcObject = e.streams[0];
      };
      peer.onconnectionstatechange = () => {
        if (peer !== pc.current) return;
        if (peer.connectionState === "connected") set("Connected");
        if (peer.connectionState === "failed") {
          end();
          fail("Connection failed. Try another network.");
        }
      };
      media.getTracks().forEach((t) => peer.addTrack(t, media));
      if (incoming) await description(incoming);
      await peer.setLocalDescription(
        incoming ? await peer.createAnswer() : await peer.createOffer(),
      );
      if (peer !== pc.current) return;
      signal(
        incoming ? "call_answer" : "call_offer",
        peer.localDescription.toJSON(),
      );
      if (peer.connectionState !== "connected")
        set(
          incoming
            ? "Connecting…"
            : "Calling… Both people must open this chat.",
        );
    } catch (err) {
      if (g === generation.current) {
        const opened = !!stream.current;
        signal("call_end");
        end(false);
        fail(
          err.name === "NotReadableError"
            ? "Camera or microphone is busy. Close other video apps and retry."
            : err.name === "NotFoundError"
              ? "Connect a camera and microphone, then retry."
              : opened || err.name === "OperationError"
                ? "Call setup failed. Reopen this chat on both devices and retry."
                : "Allow camera and microphone access on localhost or HTTPS and try again.",
        );
      }
    }
  }
  useEffect(() => {
    const handlers = {
      call_offer: (d) => {
        if (!pc.current) {
          ring(d);
          fail("");
        }
      },
      call_answer: async (d) => {
        if (pc.current) {
          await description(d);
          if (pc.current?.connectionState !== "connected") set("Connecting…");
        }
      },
      ice_candidate: (d) => {
        if (pc.current?.remoteDescription) return pc.current.addIceCandidate(d);
        queue.current.push(d);
      },
      call_end: () => end(false),
    };
    const remove = Object.entries(handlers).map(([event, fn]) => {
      const listener = async (p) => {
        if (p.requestId === requestId)
          try {
            await fn(p.data);
          } catch {
            end();
            fail("Call interrupted. Please retry.");
          }
      };
      socket.on(event, listener);
      return () => socket.off(event, listener);
    });
    const disconnect = () => end(false);
    socket.on("disconnect", disconnect);
    return () => {
      remove.forEach((f) => f());
      socket.off("disconnect", disconnect);
      end();
    };
  }, [socket, requestId]);
  function toggle(kind, update) {
    const track = stream.current?.getTracks().find((t) => t.kind === kind);
    if (track) {
      track.enabled = !track.enabled;
      update(!track.enabled);
    }
  }
  return (
    <article className="card stack" id="video">
      <h3>Video call</h3>
      <div hidden={!status} className="videos">
        <video autoPlay playsInline ref={remote} />
        <video autoPlay muted playsInline ref={local} />
      </div>
      {error && <p className="error">{error}</p>}
      {status && <span role="status">{status}</span>}
      <div className="row">
        {offer ? (
          <>
            <strong>Incoming call</strong>
            <button onClick={() => start(offer)}>Answer</button>
            <button onClick={() => end()}>Decline</button>
          </>
        ) : status ? (
          <>
            <button onClick={() => toggle("audio", mic)}>
              {mute ? "Unmute" : "Mute"}
            </button>
            <button onClick={() => toggle("video", cam)}>
              {off ? "Camera on" : "Camera off"}
            </button>
            <button className="dark" onClick={() => end()}>
              End call
            </button>
          </>
        ) : (
          <button disabled={!ready} onClick={() => start()}>
            Start call
          </button>
        )}
      </div>
    </article>
  );
}
