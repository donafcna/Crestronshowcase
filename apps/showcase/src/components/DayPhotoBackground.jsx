import React, { useCallback, useEffect, useRef, useState } from 'react';
import '../ftv-luxury/background.css';
import './restaurant-photo.css';
import { DAY_PHOTOS, DAY_SECONDS, NIGHT_SECONDS, a10Levels, createDayPhoto, hotelLevels } from './dayPhoto';
import { useTranslation } from '../context/LanguageContext';
import { createWheelNavigation } from '../utils/wheelNavigation';

const KEPT = 3; // photos gardées en mémoire : la vue affichée et les deux précédentes
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Une photo : chargée au premier affichage, arrêtée quand elle est cachée.
// Chaque vue a son heure : le bâtiment s'ouvre de nuit, tout illuminé ; une pièce s'ouvre de jour.
function DayPhoto({ id, view, active, center, levelsOf, onReady, onError }) {
  const canvasRef = useRef(null), engineRef = useRef(null), inputRef = useRef({ active, center });
  const clock = useRef({ offset: id === 'overview' ? NIGHT_SECONDS : DAY_SECONDS, started: 0 });

  useEffect(() => {
    if (active) clock.current.started = performance.now();
    inputRef.current = { active, center: inputRef.current.center };
    engineRef.current?.setRunning(active && !document.hidden);
  }, [active]);
  useEffect(() => { inputRef.current.center = center; engineRef.current?.setCenter(center); }, [center]);

  useEffect(() => {
    let dead = false, timer = 0;
    const update = () => {
      const engine = engineRef.current;
      engine.setCenter(inputRef.current.center);
      const levels = levelsOf(id, view);
      if (levels) engine.setLevels(levels);
      engine.setRunning(inputRef.current.active && !document.hidden);
    };
    createDayPhoto(canvasRef.current, view, {
      reducedMotion: reduced(),
      seconds: () => clock.current.offset + (reduced() ? 0 : (performance.now() - clock.current.started) / 1000),
    }).then(engine => {
      if (dead) { engine.destroy(); return; }
      engineRef.current = engine;
      clock.current.started = performance.now();
      update(); timer = setInterval(update, 100); onReady(id);
    }).catch(error => { if (!dead) { console.warn('Décor photo indisponible, maquette 3D affichée.', error); onError(); } });
    return () => { dead = true; clearInterval(timer); engineRef.current?.destroy(); engineRef.current = null; };
  }, [id, view, levelsOf, onReady, onError]);

  return <canvas ref={canvasRef} className="restaurant-photo" data-view={id} data-active={active} role="img" aria-label={view.alt} />;
}

// Lieux réels, décors générés : la page le dit.
const NOTICE = { fr: 'Images d’illustration', en: 'Illustrative images', de: 'Symbolbilder' };
const LIT = { lamps: [1, 1, 1, 1], shades: [] };

/** Fond photo « journée qui passe ». Sans WebGL ou sans image : la maquette 3D (fallback) prend le relais. */
export function DayPhotoBackground({ projectId, stageRef, guiFrameRef, fallback }) {
  const views = DAY_PHOTOS[projectId], { lang } = useTranslation();
  const rootRef = useRef(null), hotelRef = useRef(null), roomRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [room, setRoom] = useState(null);          // dernière pièce choisie dans le GUI
  const [overview, setOverview] = useState(true);  // vue globale à l'ouverture et à la molette vers le bas
  const [opened, setOpened] = useState([]);        // photos en mémoire, la plus récente à la fin
  const [loaded, setLoaded] = useState([]);        // photos prêtes à l'affichage
  const [center, setCenter] = useState(.5);        // milieu de l'espace libre à droite du téléphone
  const photoReady = useCallback(id => setLoaded(all => [...all.filter(item => item !== id), id]), []);
  const photoError = useCallback(() => setFailed(true), []);
  const wanted = overview || !views[room] ? 'overview' : room;
  // La vue précédente reste affichée pendant le chargement de la suivante.
  const photo = [...opened].reverse().find(id => loaded.includes(id));

  const levelsOf = useCallback((id, view) => {
    if (id === 'overview') return LIT;
    if (projectId === 'hotel-brassus') return hotelRef.current?.[id] && hotelLevels(hotelRef.current[id], view);
    const bench = guiFrameRef.current?.contentWindow?.A10Bench, state = bench?.getState?.();
    return state && a10Levels(bench.config, state, id, view);
  }, [projectId, guiFrameRef]);

  useEffect(() => {
    setOpened(all => {
      const next = [...all.filter(id => id !== wanted), wanted].slice(-KEPT);
      setLoaded(ids => ids.filter(id => next.includes(id)));
      return next;
    });
  }, [wanted]);

  useEffect(() => {
    if (failed) return undefined;
    const stage = stageRef.current, gui = () => guiFrameRef.current?.contentWindow;
    let guiDocument = null, touched = null;
    const show = (id, open) => {
      if (!DAY_PHOTOS[projectId][id]) return;
      roomRef.current = id; setRoom(id);
      if (open) setOverview(false);
    };
    const receive = event => {
      if (event.origin !== location.origin || event.source !== gui() || event.data?.channel !== 'hdh-demo') return;
      hotelRef.current = { ...hotelRef.current, [event.data.zone]: event.data };
      show(event.data.zone, event.data.focus);
    };
    const tick = () => {
      const box = rootRef.current?.getBoundingClientRect();
      const phone = stage?.querySelector('.phone-device-frame')?.getBoundingClientRect();
      const side = stage?.querySelector('.workspace-device-sidebar')?.getBoundingClientRect();
      if (box?.width && phone) setCenter(Math.round(((phone.right + (side ? side.left : box.right)) / 2 - box.left) / box.width * 200) / 200);
      const win = gui();
      if (projectId === 'hotel-brassus') {
        if (win?.HDH_PHONE && win.document !== guiDocument) { guiDocument = win.document; win.postMessage({ channel: 'hdh-request' }, location.origin); }
      } else {
        const bench = win?.A10Bench, current = bench?.getRoom?.(), state = bench?.getState?.();
        if (current && current !== roomRef.current) { show(current, roomRef.current !== null); touched = null; } // la pièce d'ouverture garde la vue globale
        if (state && current) {
          const own = item => item.roomId === current;
          const orders = {
            lights: bench.config.lights.filter(own).map(light => state.lights[light.index - 1]).join(),
            moving: bench.config.shades.filter(own).some(shade => state.shadeMotion?.[shade.index - 1]),
          };
          if (touched && (orders.lights !== touched.lights || (orders.moving && !touched.moving))) setOverview(false); // une commande montre son effet dans la pièce
          touched = orders;
        }
      }
    };
    const wheel = createWheelNavigation(delta => setOverview(delta > 0), { enabled: () => !document.hidden, height: () => stage?.clientHeight || innerHeight });
    window.addEventListener('message', receive);
    stage?.addEventListener('wheel', wheel, { passive: false });
    tick();
    const timer = setInterval(tick, 100);
    return () => { clearInterval(timer); wheel.dispose(); window.removeEventListener('message', receive); stage?.removeEventListener('wheel', wheel); };
  }, [projectId, stageRef, guiFrameRef, failed]);

  if (failed) return fallback;
  return <div ref={rootRef} className="plan3d-bg-container luxury-background" data-ready={Boolean(photo)} data-photo={photo}>
    {opened.map(id => <DayPhoto key={id} id={id} view={views[id]} active={photo === id} center={center} levelsOf={levelsOf} onReady={photoReady} onError={photoError} />)}
    {photo && <span className="day-photo-notice" style={{ left: `${center * 100}%` }}>{NOTICE[lang] || NOTICE.fr}</span>}
    {!photo && <span className="luxury-background-loading" role="status">Chargement du décor…</span>}
  </div>;
}
