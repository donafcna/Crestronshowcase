import React, { useEffect, useRef, useState } from 'react';
import './restaurant-photo.css';
import { DAY_PHOTOS, a10Levels, createDayPhoto } from './dayPhoto';

// Photo de la pièce choisie dans le GUI Six Senses A10, posée sur la maquette 3D.
// Une pièce sans photo, ou une photo qui ne se charge pas, laisse voir la maquette.
export function DayPhotoLayer({ projectId, stageRef, guiFrameRef, tourSessionRef }) {
  const canvasRef = useRef(null);
  const [room, setRoom] = useState(null);
  const [ready, setReady] = useState(null);
  const view = DAY_PHOTOS[projectId]?.[room];

  useEffect(() => {
    const timer = setInterval(() => {
      const phase = window.__plan3d?.navigation().phase;
      const wanted = guiFrameRef.current?.contentWindow?.A10Bench?.getRoom?.();
      setRoom((phase === 'room' || phase === 'focusing') && DAY_PHOTOS[projectId]?.[wanted] ? wanted : null);
    }, 100);
    return () => clearInterval(timer);
  }, [projectId, guiFrameRef]);

  useEffect(() => {
    if (!view) return undefined;
    let engine = null, dead = false;
    const update = () => {
      const canvas = canvasRef.current?.getBoundingClientRect(), stage = stageRef.current;
      const phone = stage?.querySelector('.phone-device-frame')?.getBoundingClientRect();
      const side = stage?.querySelector('.workspace-device-sidebar')?.getBoundingClientRect();
      if (canvas?.width && phone) engine.setCenter((phone.right + (side ? side.left : canvas.right)) / 2 / canvas.width - canvas.left / canvas.width);
      const bench = guiFrameRef.current?.contentWindow?.A10Bench, state = bench?.getState?.();
      if (state) engine.setLevels(a10Levels(bench.config, state, room, view));
      engine.setRunning(!document.hidden);
    };
    let timer = 0;
    createDayPhoto(canvasRef.current, view, {
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      seconds: () => tourSessionRef?.current?.seconds() ?? 0,
    }).then(created => {
      if (dead) { created.destroy(); return; }
      engine = created; update(); timer = setInterval(update, 100); setReady(room);
    }).catch(error => console.warn('Décor photo indisponible, maquette 3D affichée.', error));
    return () => { dead = true; clearInterval(timer); engine?.destroy(); setReady(null); };
  }, [view, room, stageRef, guiFrameRef, tourSessionRef]);

  return view ? <canvas key={room} ref={canvasRef} className="restaurant-photo" data-room={room} data-active={ready === room} role="img" aria-label={view.alt} /> : null;
}
