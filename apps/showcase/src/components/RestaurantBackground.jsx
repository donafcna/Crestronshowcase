import React, { useCallback, useEffect, useRef, useState } from 'react';
import '../ftv-luxury/background.css';
import './restaurant-photo.css';
import { PHOTO_ZONES, createRestaurantPhoto } from './restaurantPhoto';

const channel = 'ftv-restaurant/v1';

const KEPT = 3; // photos gardées en mémoire : la vue affichée et les deux précédentes

// Une photo : chargée au premier affichage, arrêtée quand elle est cachée.
function RestaurantPhoto({ id, active, zoneLevels, center, onReady, onError }) {
  const canvasRef = useRef(null), engineRef = useRef(null), inputRef = useRef(null);
  const zone = PHOTO_ZONES[id];

  useEffect(() => {
    const apply = () => {
      const engine = engineRef.current, input = inputRef.current;
      engine?.setCenter(input.center);
      engine?.setLevels(input.zoneLevels[zone.rooms ? 'exterior' : id], input.zoneLevels);
      engine?.setRunning(input.active);
    };
    inputRef.current = { active, zoneLevels, center, apply };
    apply();
  }, [active, zoneLevels, center, id, zone]);

  useEffect(() => {
    let dead = false;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    createRestaurantPhoto(canvasRef.current, zone, { reducedMotion }).then(engine => {
      if (dead) { engine.destroy(); return; }
      engineRef.current = engine;
      inputRef.current.apply();
      onReady(id);
    }).catch(error => { if (!dead) { console.warn('Décor photo indisponible, maquette 3D affichée.', error); onError(); } });
    return () => { dead = true; engineRef.current?.destroy(); engineRef.current = null; };
  }, [zone, id, onReady, onError]);

  return <canvas ref={canvasRef} className="restaurant-photo" data-zone={id} data-active={active} role="img" aria-label={zone.alt} />;
}

export function RestaurantBackground({ stageRef }) {
  const frameRef = useRef(null), layoutRef = useRef(() => {});
  const lastStateRef = useRef(null);
  const lastWheelRef = useRef(0);
  const [ready, setReady] = useState(false);         // maquette 3D prête (secours seulement)
  const [fallback, setFallback] = useState(false);   // photos indisponibles : maquette 3D
  const [gui, setGui] = useState({ zone: 'exterior', zoneLevels: {} });
  const [overview, setOverview] = useState(true);    // vue globale à l'ouverture et à la molette vers le bas
  const [opened, setOpened] = useState([]);          // photos en mémoire, la plus récente à la fin
  const [loaded, setLoaded] = useState([]);          // photos prêtes à l'affichage
  const [center, setCenter] = useState(.5);          // milieu de l'espace libre à droite du téléphone
  const photoReady = useCallback(id => setLoaded(all => [...all.filter(item => item !== id), id]), []);
  const photoError = useCallback(() => setFallback(true), []);
  const wanted = overview || !PHOTO_ZONES[gui.zone] ? 'overview' : gui.zone;
  // La vue précédente reste affichée pendant le chargement de la suivante.
  const photo = fallback ? null : [...opened].reverse().find(id => loaded.includes(id));

  useEffect(() => {
    setOpened(all => {
      const next = [...all.filter(id => id !== wanted), wanted].slice(-KEPT);
      setLoaded(ids => ids.filter(id => next.includes(id)));
      return next;
    });
  }, [wanted]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const origin = location.origin;
    const send = (type, payload = {}) => frameRef.current?.contentWindow?.postMessage({ channel, type, ...payload }, origin);
    const layout = () => {
      const canvas = stage.querySelector('.restaurant-background')?.getBoundingClientRect();
      const phone = stage.querySelector('.phone-device-frame')?.getBoundingClientRect();
      const side = stage.querySelector('.workspace-device-sidebar')?.getBoundingClientRect();
      if (!canvas?.width || !canvas.height || !phone) return;
      const x = phone.right - canvas.left + 12;
      const y = Math.max(86, phone.top - canvas.top + 4);
      const right = side ? side.left - canvas.left - 10 : canvas.width - 18;
      setCenter(Math.round((x + right) / 2 / canvas.width * 200) / 200);
      send('viewport', { viewport: { x, y, w: Math.max(260, right - x), h: Math.max(220, Math.min(phone.height + 20, canvas.height - y - 18)) } });
    };
    layoutRef.current = layout;
    const message = event => {
      if (event.origin === origin && frameRef.current && event.source === frameRef.current.contentWindow && event.data?.channel === channel && event.data.type === 'ready') {
        setReady(true); layout();
        if (lastStateRef.current) send('state', lastStateRef.current);
      }
    };
    const control = event => {
      lastStateRef.current = event.detail || {};
      send('state', lastStateRef.current);
      const { zone, zoneLevels = {} } = lastStateRef.current;
      setGui(previous => { if (previous.zone !== zone) setOverview(false); return { zone, zoneLevels }; });
    };
    const wheel = event => {
      const now = performance.now();
      if (Math.abs(event.deltaY) < 3 || now - lastWheelRef.current < 550) return;
      lastWheelRef.current = now;
      send('view', { view: event.deltaY > 0 ? 'overview' : 'focus' });
      setOverview(event.deltaY > 0);
    };
    window.addEventListener('message', message);
    window.addEventListener('ftv-restaurant-control', control);
    window.addEventListener('resize', layout);
    stage.addEventListener('wheel', wheel, { passive: true });
    const observer = new ResizeObserver(layout); observer.observe(stage);
    const timer = setInterval(layout, 500);
    return () => {
      clearInterval(timer); observer.disconnect();
      window.removeEventListener('message', message); window.removeEventListener('ftv-restaurant-control', control); window.removeEventListener('resize', layout);
      stage.removeEventListener('wheel', wheel);
    };
  }, [stageRef]);

  return <div className="plan3d-bg-container luxury-background restaurant-background" data-ready={ready} data-photo={photo || undefined}>
    {fallback && <iframe ref={frameRef} className="luxury-background-frame" onLoad={() => layoutRef.current()} src="/restaurant-lumiere/model.html?v=2.2.10" title="Maquette 3D du restaurant Kyoto Gardens" tabIndex={-1} aria-hidden="true" />}
    {!fallback && opened.map(id => <RestaurantPhoto key={id} id={id} active={photo === id} zoneLevels={gui.zoneLevels} center={center} onReady={photoReady} onError={photoError} />)}
    {!photo && !ready && <span className="luxury-background-loading" role="status">Ouverture du restaurant…</span>}
  </div>;
}
