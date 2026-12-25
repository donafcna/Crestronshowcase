import { useEffect, useId, useState } from 'react';
import { useTranslation } from '../context/LanguageContext';
import './tv-library.css';

const LABELS = {
  fr: { title: 'Programme TV', choose: 'Choisir un programme', room: 'Choisissez une pièce avec TV' },
  en: { title: 'TV programme', choose: 'Choose a programme', room: 'Choose a room with a TV' },
  de: { title: 'TV-Programm', choose: 'Programm wählen', room: 'Raum mit Fernseher wählen' },
};

export function TVLibraryTools() {
  const { lang } = useTranslation();
  const L = LABELS[lang] || LABELS.fr;
  const id = useId();
  const [snapshot, setSnapshot] = useState(null);
  useEffect(() => {
    const update = () => {
      const next = window.__plan3d?.tvLibrary?.() || null;
      setSnapshot(previous => previous?.available === next?.available
        && previous?.selected === next?.selected && previous?.room === next?.room
        && previous?.programmes === next?.programmes ? previous : next);
    };
    update();
    const timer = setInterval(update, 250);
    window.addEventListener('plan3d-ready', update);
    return () => { clearInterval(timer); window.removeEventListener('plan3d-ready', update); };
  }, []);
  return <section className="tv-library-tools" aria-label={L.title}>
    <label htmlFor={id}>{L.title}</label>
    <select id={id} value={snapshot?.selected || ''} disabled={!snapshot?.available}
      onChange={event => {
        if (window.__plan3d?.selectTVProgramme?.(event.target.value)) {
          setSnapshot(window.__plan3d.tvLibrary());
        }
      }}>
      <option value="" disabled>{L.choose}</option>
      {(snapshot?.programmes || []).map(programme => <option key={programme.id} value={programme.id}>
        {programme.title[lang] || programme.title.fr} · {Math.floor(programme.seconds / 60)}:{String(Math.floor(programme.seconds % 60)).padStart(2, '0')}
      </option>)}
    </select>
    {!snapshot?.available && <small>{L.room}</small>}
  </section>;
}
