// Silent programmes shared by the TV renderer and its showcase selector.
export const TV_PROGRAMMES = [
  { id: 'film', source: 1, file: 'adventure-60s-v1.mp4', seconds: 60.125,
    title: { fr: 'Film d’aventures', en: 'Adventure film', de: 'Abenteuerfilm' } },
  { id: 'race', source: 2, file: 'f1-runway.mp4', seconds: 10.042,
    title: { fr: 'Course automobile', en: 'Motor racing', de: 'Autorennen' } },
  { id: 'football', source: 3, file: 'football-pressing.mp4', seconds: 20,
    title: { fr: 'Football', en: 'Football', de: 'Fussball' } },
  { id: 'tennis', source: 4, file: 'tennis-extended-20261229.mp4', seconds: 15.041667,
    title: { fr: 'Tennis', en: 'Tennis', de: 'Tennis' } },
  { id: 'ski', source: 4, file: 'ski-alpin-v1.mp4', seconds: 10.042,
    title: { fr: 'Ski alpin', en: 'Alpine skiing', de: 'Ski alpin' } },
];

export function getTVProgramme(source, programmeId) {
  return TV_PROGRAMMES.find(p => p.source === source && p.id === programmeId)
    || TV_PROGRAMMES.find(p => p.source === source)
    || null;
}
