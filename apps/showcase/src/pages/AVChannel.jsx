import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icons } from '../icons';
import { Link, useRouter } from '../router';
import { useTranslation } from '../context/LanguageContext';
import videos from '../data/avChannel.json';
import '../av-channel.css';

const TEXT = {
  fr: { back: 'Les interfaces', tagline: 'Les idées prennent vie.', intro: 'Éclairage, interfaces et vie connectée. Les réalisations, les démonstrations et les coulisses de Frequence TV, en images.', featured: 'À la une', watch: 'Voir le film', library: 'Tous les films', search: 'Rechercher un film, un lieu, un sujet…', all: 'Tout', chantier: 'Sur chantier', eclairage: 'Éclairage', interfaces: 'Interfaces', 'vie-connectee': 'Vie connectée', programmes: 'Programmes TV', formats: 'Tous les formats', horizontal: 'Paysage', portrait: 'Portrait', selection: 'La sélection', latest: 'Les plus récents', az: 'De A à Z', films: 'films', versions: 'formats', results: 'films à découvrir', empty: 'Aucun film ne correspond à cette recherche.', clear: 'Effacer les filtres', real: 'Prises réelles', illustration: 'Illustration IA', related: 'À regarder aussi', share: 'Copier le lien', copied: 'Lien copié', copyFail: 'Copiez cette adresse pour partager le film.', download: 'Télécharger le MP4', format: 'Choisir une version', silent: 'Sans son', audio: 'Avec son', captions: 'Sous-titres FR intégrés', subtitles: 'Sous-titres français', original: 'Les vidéos sont présentées dans leur langue originale.', about: 'À propos de ce film', footer: 'Concevoir, programmer, partager.', missing: 'Ce film n’est pas disponible.', error: 'La vidéo n’a pas pu être chargée.', retry: 'Réessayer', return: 'Retour aux films', next: 'Film suivant', prev: 'Film précédent', collection: 'Collection', language: 'Langue', nature: 'Les illustrations IA présentent des scènes fictives ou des commandes simulées.', countVersion: 'versions' },
  en: { back: 'Explore interfaces', tagline: 'Ideas come to life.', intro: 'Lighting, interfaces and connected living. Films, demonstrations and behind the scenes with Frequence TV.', featured: 'Featured', watch: 'Watch film', library: 'All films', search: 'Search for a film, a place, a topic…', all: 'All', chantier: 'On site', eclairage: 'Lighting', interfaces: 'Interfaces', 'vie-connectee': 'Connected living', programmes: 'TV programmes', formats: 'All formats', horizontal: 'Landscape', portrait: 'Portrait', selection: 'Our selection', latest: 'Newest first', az: 'A to Z', films: 'films', versions: 'formats', results: 'films to explore', empty: 'No films match your search.', clear: 'Clear filters', real: 'Real footage', illustration: 'AI illustration', related: 'Watch next', share: 'Copy link', copied: 'Link copied', copyFail: 'Copy this address to share the film.', download: 'Download MP4', format: 'Choose a version', silent: 'No audio', audio: 'With audio', captions: 'French captions included', subtitles: 'French captions', original: 'Films are shown in their original language.', about: 'About this film', footer: 'Design, programme, share.', missing: 'This film is not available.', error: 'The video could not be loaded.', retry: 'Try again', return: 'Back to films', next: 'Next film', prev: 'Previous film', collection: 'Collection', language: 'Language', nature: 'AI illustrations show fictional scenes or simulated controls.', countVersion: 'versions' },
  de: { back: 'Oberflächen entdecken', tagline: 'Ideen werden lebendig.', intro: 'Licht, Oberflächen und vernetztes Wohnen. Filme, Demonstrationen und Einblicke hinter die Kulissen von Frequence TV.', featured: 'Im Fokus', watch: 'Film ansehen', library: 'Alle Filme', search: 'Film, Ort oder Thema suchen…', all: 'Alle', chantier: 'Vor Ort', eclairage: 'Licht', interfaces: 'Oberflächen', 'vie-connectee': 'Vernetztes Wohnen', programmes: 'TV-Programme', formats: 'Alle Formate', horizontal: 'Querformat', portrait: 'Hochformat', selection: 'Unsere Auswahl', latest: 'Neueste zuerst', az: 'A bis Z', films: 'Filme', versions: 'Formate', results: 'Filme entdecken', empty: 'Keine Filme entsprechen dieser Suche.', clear: 'Filter zurücksetzen', real: 'Reale Aufnahmen', illustration: 'KI-Illustration', related: 'Weitere Filme', share: 'Link kopieren', copied: 'Link kopiert', copyFail: 'Diese Adresse kopieren, um den Film zu teilen.', download: 'MP4 herunterladen', format: 'Version auswählen', silent: 'Ohne Ton', audio: 'Mit Ton', captions: 'Französische Untertitel integriert', subtitles: 'Französische Untertitel', original: 'Die Filme werden in ihrer Originalsprache gezeigt.', about: 'Über diesen Film', footer: 'Planen, programmieren, teilen.', missing: 'Dieser Film ist nicht verfügbar.', error: 'Das Video konnte nicht geladen werden.', retry: 'Erneut versuchen', return: 'Zurück zu den Filmen', next: 'Nächster Film', prev: 'Vorheriger Film', collection: 'Sammlung', language: 'Sprache', nature: 'KI-Illustrationen zeigen fiktive Szenen oder simulierte Steuerungen.', countVersion: 'Versionen' },
};
const categories = ['all', 'chantier', 'eclairage', 'interfaces', 'vie-connectee', 'programmes'];
const normalise = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const duration = seconds => { const total = Math.round(seconds); return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`; };
const isPortrait = variant => variant.height > variant.width;

function Card({ film, t, open, preferredFormat }) {
  const variant = film.variants.find(v => preferredFormat === 'portrait' ? isPortrait(v) : preferredFormat === 'horizontal' ? !isPortrait(v) : false) || film.variants[0];
  return <article className="av-card">
    <button className="av-card-open" onClick={() => open(film, variant)} aria-label={`${t.watch} · ${film.title}`}>
      <div className="av-card-image"><img src={variant.poster} alt="" loading="lazy" width="640" height="360" /><span className="av-card-play"><Icons.Play size={23} fill="currentColor" /></span><span className="av-duration">{duration(variant.duration)}</span></div>
      <div className="av-card-copy"><span className="av-card-category">{t[film.category]}</span><h3>{film.title}</h3><span className="av-card-meta">{film.nature === 'documentaire' ? t.real : t.illustration}{film.variants.length > 1 && ` · ${film.variants.length} ${t.countVersion}`}</span></div>
    </button>
  </article>;
}

export default function AVChannel() {
  const { lang, changeLanguage, supportedLangs } = useTranslation();
  const t = TEXT[lang] || TEXT.fr;
  const route = useRouter();
  const container = useRef(null);
  const player = useRef(null);
  const [category, setCategory] = useState('all');
  const [format, setFormat] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('selection');
  const [copyStatus, setCopyStatus] = useState('');
  const [playbackError, setPlaybackError] = useState(false);
  const [retry, setRetry] = useState(0);
  const film = videos.find(v => v.id === route.videoId);
  const variant = film?.variants.find(v => v.id === route.query.format) || film?.variants[0];
  const featured = videos.find(v => v.featured) || videos[0];
  const filmIndex = videos.findIndex(v => v.id === film?.id);
  const shareUrl = film ? `${window.location.origin}/av-channel/${film.id}?format=${encodeURIComponent(variant.id)}` : '';
  const filtered = useMemo(() => {
    const needle = normalise(search);
    const result = videos.filter(v => (category === 'all' || v.category === category)
      && (format === 'all' || v.variants.some(item => format === 'portrait' ? isPortrait(item) : !isPortrait(item)))
      && normalise([v.title, v.description, ...v.tags].join(' ')).includes(needle));
    if (sort === 'latest') result.sort((a, b) => b.published.localeCompare(a.published));
    if (sort === 'az') result.sort((a, b) => a.title.localeCompare(b.title, lang));
    return result;
  }, [category, format, search, sort, lang]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${film ? `${film.title} · ` : ''}AV Channel | Frequence TV`;
    return () => { document.title = previous; };
  }, [film]);
  useEffect(() => {
    container.current?.scrollTo({ top: 0, behavior: 'instant' });
    setCopyStatus('');
    setPlaybackError(false);
  }, [route.videoId, variant?.id]);
  useEffect(() => {
    const video = player.current;
    return () => { video?.pause(); };
  }, [route.videoId, variant?.id]);

  const open = (item, preferred = item.variants[0]) => {
    route.navigate(`/av-channel/${item.id}?format=${encodeURIComponent(preferred.id)}&lang=${lang}`);
  };
  const share = async () => {
    try { await navigator.clipboard.writeText(shareUrl); setCopyStatus('copied'); }
    catch { setCopyStatus('manual'); }
  };
  const clear = () => { setCategory('all'); setFormat('all'); setSearch(''); setSort('selection'); };

  return <div className="av-channel" ref={container}>
    <a className="av-skip" href="#av-content">{t.library}</a>
    <header className="av-topbar">
      <Link to="/av-channel" className="av-brand" aria-label="AV Channel · Frequence TV"><span className="av-brand-mark"><Icons.Play size={20} fill="currentColor" /></span><span>AV<span className="av-brand-light">CHANNEL</span></span></Link>
      <div className="av-top-actions"><Link to="/interfaces" className="av-back-site"><Icons.ArrowLeft size={17} /><span>{t.back}</span></Link><label className="av-language"><span className="av-sr-only">{t.language}</span><Icons.Globe size={17} /><select value={lang} onChange={event => changeLanguage(event.target.value)}>{supportedLangs.map(value => <option key={value} value={value}>{value.toUpperCase()}</option>)}</select></label></div>
    </header>
    <main id="av-content" className="av-content">
      {!route.videoId && <section className="av-channel-heading"><div className="av-heading-copy"><p className="av-eyebrow">FREQUENCE TV / AV CHANNEL</p><h1>{t.tagline}</h1><p className="av-intro">{t.intro}</p><p className="av-heading-stats"><span>{videos.length} {t.films}</span><span>{videos.reduce((sum, item) => sum + item.variants.length, 0)} {t.versions}</span></p></div><div className="av-ftv-logo"><img src="/videos/av-channel/frequence-tv.svg" alt="Frequence TV" width="653" height="96" /></div></section>}

      {route.videoId ? film ? <section className="av-watch" aria-label={film.title}>
        <Link to="/av-channel" className="av-return"><Icons.ArrowLeft size={17} />{t.return}</Link>
        <div className={`av-player ${isPortrait(variant) ? 'av-player-portrait' : ''}`}>
          <video ref={player} key={`${film.id}-${variant.id}-${retry}`} src={variant.url} controls playsInline preload="metadata" poster={variant.playerPoster || variant.poster} onError={() => setPlaybackError(true)} aria-label={film.title}>
            {variant.captions && <track kind="captions" src={variant.captions} srcLang="fr" label="Français" />}
          </video>
          {playbackError && <div className="av-playback-error" role="alert"><p>{t.error}</p><button onClick={() => { setPlaybackError(false); setRetry(value => value + 1); }}>{t.retry}</button><a href={variant.url}>{t.download}</a></div>}
        </div>
        <div className="av-watch-info"><div><p className="av-eyebrow">{t[film.category]} / {film.nature === 'documentaire' ? t.real : t.illustration}</p><h2>{film.title}</h2><p>{film.description}</p></div><div className="av-watch-tools"><button onClick={share}><Icons.Share2 size={17} />{copyStatus === 'copied' ? t.copied : t.share}</button><a href={variant.url} download={`${film.id}-${variant.id}.mp4`}><Icons.ArrowDown size={17} />{t.download}</a></div></div>
        {copyStatus === 'manual' && <label className="av-manual-share">{t.copyFail}<input readOnly value={shareUrl} onFocus={event => event.target.select()} /></label>}
        <div className="av-version-row" aria-label={t.format}>{film.variants.map(item => <button key={item.id} aria-pressed={variant.id === item.id} onClick={() => route.setQuery({ format: item.id })}>{item.label}</button>)}<span>{duration(variant.duration)} · {variant.width} × {variant.height} · {variant.audio ? t.audio : t.silent}{variant.burnedCaptions && ` · ${t.captions}`}</span></div>
        {film.nature !== 'documentaire' && <p className="av-nature-note"><Icons.Sparkles size={16} />{t.nature}</p>}
        <nav className="av-next-prev" aria-label={t.related}><button disabled={filmIndex <= 0} onClick={() => open(videos[filmIndex - 1])}><Icons.ChevronLeft size={18} />{t.prev}</button><button disabled={filmIndex === videos.length - 1} onClick={() => open(videos[filmIndex + 1])}>{t.next}<Icons.ChevronRight size={18} /></button></nav>
      </section> : <section className="av-empty"><h2>{t.missing}</h2><Link to="/av-channel">{t.return}</Link></section>
      : <section className="av-featured" aria-label={t.featured}>
          <button className="av-featured-visual" onClick={() => open(featured)} aria-label={`${t.watch} · ${featured.title}`}><img src={featured.variants[0].poster} alt="" width="640" height="360" fetchPriority="high" /><span className="av-featured-play"><Icons.Play size={35} fill="currentColor" /></span></button>
          <div className="av-featured-copy"><p className="av-eyebrow"><span className="av-live-dot" />{t.featured} / {t.real}</p><h2>{featured.title}</h2><p>{featured.description}</p><button className="av-primary" onClick={() => open(featured)}><Icons.Play size={18} fill="currentColor" />{t.watch}<span>{duration(featured.variants[0].duration)}</span></button></div>
        </section>}

      <section className="av-library" aria-labelledby="av-library-title"><div className="av-library-title"><h2 id="av-library-title">{film ? t.related : t.library}</h2><span aria-live="polite">{filtered.length} {t.results}</span></div>
        <div className="av-search-row"><label className="av-search"><Icons.Search size={20} /><span className="av-sr-only">{t.search}</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={t.search} /></label><label><span className="av-sr-only">{t.formats}</span><select value={format} onChange={event => setFormat(event.target.value)}><option value="all">{t.formats}</option><option value="horizontal">{t.horizontal}</option><option value="portrait">{t.portrait}</option></select></label><label><span className="av-sr-only">{t.selection}</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="selection">{t.selection}</option><option value="latest">{t.latest}</option><option value="az">{t.az}</option></select></label></div>
        <div className="av-categories" aria-label={t.collection}>{categories.map(value => <button key={value} onClick={() => setCategory(value)} aria-pressed={category === value}>{t[value]}<span>{value === 'all' ? videos.length : videos.filter(item => item.category === value).length}</span></button>)}</div>
        {filtered.length ? <div className="av-grid">{filtered.map(item => <Card key={item.id} film={item} t={t} open={open} preferredFormat={format} />)}</div> : <div className="av-empty"><Icons.Search size={30} /><p>{t.empty}</p><button onClick={clear}>{t.clear}</button></div>}
      </section>
      <footer className="av-footer"><div><strong>AV CHANNEL</strong><span>Frequence TV · {t.footer}</span></div><p>{t.original}</p><Link to="/interfaces">{t.back}<Icons.ArrowRight size={16} /></Link></footer>
    </main>
  </div>;
}
