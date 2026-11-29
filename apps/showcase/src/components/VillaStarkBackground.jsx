import { useEffect, useRef, useState } from "react";

// Each Showcase owns a channel: two open projects cannot exchange commands.
export function VillaStarkBackground({ channel, projectId = "villa-stark" }) {
  return <iframe className="villa-stark-background" title={`${projectId === "my-jewel" ? "M/Y Jewel" : "Villa Stark"} — fond animé`} src={`/showcases/${projectId}/index.html?mode=background&channel=${channel}`} sandbox="allow-scripts allow-same-origin" />;
}

export function VillaStarkTools({ channel, projectId = "villa-stark" }) {
  const bus = useRef(null);
  const [room, setRoom] = useState("");
  useEffect(() => { const connection = new BroadcastChannel(`${projectId}:${channel}`); bus.current = connection; connection.onmessage = ({data}) => { if (data?.type === "state") setRoom(data.snapshot?.room || ""); }; connection.postMessage({type:"request-state"}); return () => { connection.close(); bus.current = null; }; }, [channel, projectId]);
  const send = (action, value) => bus.current?.postMessage({ type: "command", action, value });
  return <div className="villa-stark-tools">
    <span data-jewel={projectId === "my-jewel" ? "true" : undefined}>{projectId === "my-jewel" ? "M/Y Jewel" : "Villa Stark"} · simulation</span>
    {projectId === "my-jewel" && <label className="jewel-place-label">Espace<select aria-label="Espace" value={room} onChange={e => { const value = e.target.value; setRoom(value); send(value ? "room" : "exterior", value); }}><option value="">Vue extérieure</option>{[["Living","Salon"],["Dining","Carré"],["Kitchen","Cuisine"],["Office","Bureau capitaine"],["Cinema","Cinéma"],["Fitness","Fitness"],["Entry","Pont arrière"],["Master","Suite armateur"],["Bedroom","Cabine invités"],["Pool","Beach club"]].map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>}
    <div className="stark-themes">{[["aurum", "Sombre"], ["glacier", "Clair"], ["carbone", "Verre"]].map(([id, label]) => <button key={id} onClick={() => send("theme", id)}>{label}</button>)}</div>
    <button onClick={() => send("exterior")}>Vue extérieure</button>
    <button onClick={() => send("reset")}>Réinitialiser</button>
  </div>;
}
