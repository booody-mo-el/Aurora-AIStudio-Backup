import type {
  CatalogSourceCategory,
  Film,
  FreeFilm,
  Genre,
  PlaybackClassification,
  PlaybackStatus,
  ResolvedPlaybackSource,
  WatchProvider
} from './types';

export const img = (path: string | null | undefined, size = 'w500') =>
  path ? (path.startsWith('http') ? path : `https://image.tmdb.org/t/p/${size}${path}`) : '';

export const title = (film: Film | null | undefined) => film?.title || film?.name || 'Untitled';

export const isAnimeFilm = (film: Film) =>
  (film.genre_ids?.includes(16) || film.genres?.some(g => g.id === 16)) &&
  (film.original_language === 'ja' || film.origin_country?.includes('JP'));

export async function api<T = any>(path: string): Promise<T> {
  const response = await fetch('/api/tmdb/' + path.replace(/^\/+/, ''));
  if (!response.ok) throw new Error('Could not connect to the movie service');
  return response.json();
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getModernReleaseStartDate(): string {
  const startYear = Math.min(2024, new Date().getFullYear() - 2);
  return `${startYear}-01-01`;
}

export function getDynamicYearOptions(): number[] {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear + 1; y >= 1980; y -= 1) {
    years.push(y);
  }
  return years;
}

export const baseFreeFilms: FreeFilm[] = [
  {
    id: 'night-of-the-living-dead-1968',
    tmdbId: 10331,
    posterPath: '/rb2NWyb008u1EcKCOyXs2Nmj0ra.jpg',
    backdropPath: '/5KtmBSqFtHY3I9t8lgH27Mc0bqY.jpg',
    title: 'Night of the Living Dead',
    year: 1968,
    genres: ['Horror'],
    description: 'George A. Romero’s 1968 independently produced horror feature in a restored transfer.',
    itemUrl: 'https://archive.org/details/NightOfTheLivingDead1968-Restored',
    videoUrl: 'https://archive.org/download/NightOfTheLivingDead1968-Restored/Notld1968Restoration-desktop.mp4',
    fallbackUrls: ['https://archive.org/download/NightOfTheLivingDead1968-Restored/Notld1968Restoration-desktop_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/NightOfTheLivingDead1968-Restored',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    rightsNote: 'The Internet Archive item identifies this 1968 film with Creative Commons Public Domain Mark 1.0 and lists a 95-minute, 50-second runtime. Territorial privacy, publicity, and trademark restrictions may still apply.',
    attribution: 'Night of the Living Dead (1968), George A. Romero. Restored transfer from the linked Internet Archive item.',
    runtimeSeconds: 5750,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4', '240p MP4'],
    qualitySources: [
      { label: '480p', url: 'https://archive.org/download/NightOfTheLivingDead1968-Restored/Notld1968Restoration-desktop.mp4' },
      { label: '240p', url: 'https://archive.org/download/NightOfTheLivingDead1968-Restored/Notld1968Restoration-desktop_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/NightOfTheLivingDead1968-Restored/Notld1968Restoration-desktop.asr.srt' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Midpoint', start: 2875, end: 2905 }, { label: 'Finale', start: 5680, end: 5710 }]
  },
  {
    id: 'his-girl-friday-1940',
    tmdbId: 3085,
    posterPath: '/lu86Y9zTPH3neCiUzLzHCEFHf7f.jpg',
    backdropPath: '/ihoQaiMFAz4YCTAaSIsQjRknsNH.jpg',
    title: 'His Girl Friday',
    year: 1940,
    genres: ['Comedy', 'Romance'],
    description: 'Howard Hawks’ 1940 Columbia Pictures screwball comedy feature.',
    itemUrl: 'https://archive.org/details/HisGirlFriday',
    videoUrl: 'https://archive.org/download/HisGirlFriday/MoviePowderPresentsHisGirlFriday.mp4',
    fallbackUrls: ['https://archive.org/download/HisGirlFriday/MoviePowderPresentsHisGirlFriday_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/HisGirlFriday',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'The Internet Archive item records this feature as public domain and lists a runtime of 1:28:12. Verify territorial restrictions before reuse.',
    attribution: 'His Girl Friday (1940), Howard Hawks, Columbia Pictures. Internet Archive copy.',
    runtimeSeconds: 5292,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4', '240p MP4'],
    qualitySources: [
      { label: '480p', url: 'https://archive.org/download/HisGirlFriday/MoviePowderPresentsHisGirlFriday.mp4' },
      { label: '240p', url: 'https://archive.org/download/HisGirlFriday/MoviePowderPresentsHisGirlFriday_512kb.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Midpoint', start: 2646, end: 2676 }, { label: 'Finale', start: 5220, end: 5250 }]
  },
  {
    id: 'house-on-haunted-hill-1959',
    tmdbId: 15856,
    posterPath: '/g5kdFt3piV3w1pG65W9sSToJ7HB.jpg',
    backdropPath: '/nxE4O2EFIOfanWkdaCWiBRfwjrn.jpg',
    title: 'House on Haunted Hill',
    year: 1959,
    genres: ['Horror', 'Mystery'],
    description: 'William Castle’s 1959 mystery horror classic starring Vincent Price.',
    itemUrl: 'https://archive.org/details/house_on_haunted_hill_ipod',
    videoUrl: 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill.mp4',
    fallbackUrls: ['https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/house_on_haunted_hill_ipod',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'The Internet Archive item identifies this 1959 feature as public domain with a complete runtime of 1:14:43. Verify territorial restrictions before reuse.',
    attribution: 'House on Haunted Hill (1959), directed by William Castle. Internet Archive MP4 copy.',
    runtimeSeconds: 4483,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4', '240p MP4'],
    qualitySources: [
      { label: '480p', url: 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill.mp4' },
      { label: '240p', url: 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill.asr.srt' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Midpoint', start: 2240, end: 2270 }, { label: 'Finale', start: 4420, end: 4450 }]
  },
  {
    id: 'carnival-of-souls-1962',
    tmdbId: 16093,
    posterPath: '/9ddPGH7kMe81xznwIKCt17VFUPi.jpg',
    backdropPath: '/esIoQw7VaykfHsw6fx2VltZ1R7U.jpg',
    title: 'Carnival of Souls',
    year: 1962,
    genres: ['Horror', 'Mystery'],
    description: 'Herk Harvey’s 1962 independent psychological horror feature.',
    itemUrl: 'https://archive.org/details/CarnivalofSouls',
    videoUrl: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.mp4',
    fallbackUrls: ['https://archive.org/download/CarnivalofSouls/CarnivalOfSouls_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/CarnivalofSouls',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'The Internet Archive item records this 1962 feature as public domain with a complete runtime of 1:23:00. Verify territorial rights before reuse.',
    attribution: 'Carnival of Souls (1962), directed by Herk Harvey. Internet Archive MP4 copy.',
    runtimeSeconds: 4980,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4', '240p MP4'],
    qualitySources: [
      { label: '480p', url: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.mp4' },
      { label: '240p', url: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.asr.srt' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Midpoint', start: 2490, end: 2520 }, { label: 'Finale', start: 4900, end: 4930 }]
  },
  {
    id: 'giant-gila-monster-1959',
    tmdbId: 34077,
    posterPath: '/o7LI2NQ0KtDaVaIYYhZ9PHFDV37.jpg',
    title: 'The Giant Gila Monster',
    year: 1959,
    description: 'Ray Kellogg’s 1959 public-domain creature feature in H.264/AAC browser-compatible transfers.',
    itemUrl: 'https://archive.org/details/giant-gila-monster_202508',
    videoUrl: 'https://archive.org/download/giant-gila-monster_202508/Giant%20Gila%20Monster.ia.mp4',
    fallbackUrls: [
      'https://archive.org/download/giant_gila_monster/giant_gila_monster.mp4',
      'https://archive.org/download/the-giant-gila-monster-1959/The%20Giant%20Gila%20Monster%20(1959).ia.mp4',
      'https://archive.org/download/giant_gila_monster/giant_gila_monster_512kb.mp4'
    ],
    embedUrl: 'https://archive.org/embed/giant-gila-monster_202508',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    rightsNote: 'The linked Internet Archive items carry Public Domain Mark 1.0 / Public Domain status with a complete 74-minute runtime in browser-compatible H.264/AAC FastStart MP4 encodings. Territorial restrictions may still apply outside the United States.',
    attribution: 'The Giant Gila Monster (1959), Ray Kellogg. Verified H.264/AAC public-domain transfers from Internet Archive.',
    runtimeSeconds: 4466,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['478p MP4', '1080p MP4', '360p MP4', '240p MP4'],
    qualitySources: [
      { label: '478p (Recommended)', url: 'https://archive.org/download/giant-gila-monster_202508/Giant%20Gila%20Monster.ia.mp4' },
      { label: '1080p HD', url: 'https://archive.org/download/the-giant-gila-monster-1959/The%20Giant%20Gila%20Monster%20(1959).ia.mp4' },
      { label: '360p', url: 'https://archive.org/download/giant_gila_monster/giant_gila_monster.mp4' },
      { label: '240p', url: 'https://archive.org/download/giant_gila_monster/giant_gila_monster_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/giant_gila_monster/giant_gila_monster.asr.srt' }
    ],
    countryRestrictions: ['Territorial rights should be verified'],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Midpoint', start: 2233, end: 2263 }, { label: 'Finale', start: 4400, end: 4430 }]
  },
  {
    id: 'charade-1963',
    tmdbId: 4808,
    posterUrl: 'https://archive.org/services/img/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie',
    backdropPath: '/1Q1yTxHjadsLMf7yy9xABUH6zaT.jpg',
    title: 'Charade',
    year: 1963,
    genres: ['Mystery', 'Thriller', 'Romance'],
    description: 'Stanley Donen’s 1963 Paris romantic thriller starring Audrey Hepburn and Cary Grant, released into the US public domain due to omitted copyright notice.',
    itemUrl: 'https://archive.org/details/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie',
    videoUrl: 'https://archive.org/download/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie/Charade_READY.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    rightsNote: 'The Internet Archive item carries Creative Commons Public Domain Mark 1.0 and lists a complete 113-minute runtime. Verify territorial restrictions before reuse.',
    attribution: 'Charade (1963), directed by Stanley Donen, starring Cary Grant & Audrey Hepburn. Public domain Internet Archive transfer.',
    runtimeSeconds: 6785,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['HD MP4 (FastStart)'],
    qualitySources: [
      { label: 'HD MP4 (FastStart)', url: 'https://archive.org/download/charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie/Charade_READY.mp4' }
    ],
    countryRestrictions: ['Public domain in the US; verify local rights'],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Midpoint', start: 3390, end: 3420 }, { label: 'Finale', start: 6700, end: 6730 }]
  },
  {
    id: 'nosferatu-1922',
    tmdbId: 653,
    posterUrl: 'https://archive.org/services/img/Nosferatu_most_complete_version_93_mins.',
    backdropPath: '/cA9iGtvjRGJHzDBfrq48l0eyCvA.jpg',
    title: 'Nosferatu',
    year: 1922,
    genres: ['Horror', 'Fantasy'],
    description: 'F.W. Murnau’s 1922 German Expressionist silent horror landmark in the 93-minute restored transfer.',
    itemUrl: 'https://archive.org/details/Nosferatu_most_complete_version_93_mins.',
    videoUrl: 'https://archive.org/download/Nosferatu_most_complete_version_93_mins./Nosferatu_1922_Symphony_of_Horror_512kb.mp4',
    fallbackUrls: ['https://archive.org/download/Nosferatu_DVD_quality/nosferatu-1of5_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/Nosferatu_most_complete_version_93_mins.',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · 1922 Silent Classic',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'Released in 1922 and documented as public domain on Internet Archive. Complete 93-minute feature transfer in FastStart H.264 MP4.',
    attribution: 'Nosferatu, eine Symphonie des Grauens (1922), directed by F.W. Murnau. Internet Archive restored transfer.',
    runtimeSeconds: 5602,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4 (FastStart)', url: 'https://archive.org/download/Nosferatu_most_complete_version_93_mins./Nosferatu_1922_Symphony_of_Horror_512kb.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Castle Orlok', start: 2400, end: 2430 }, { label: 'Dawn', start: 5450, end: 5480 }]
  },
  {
    id: 'the-general-1926',
    tmdbId: 961,
    posterUrl: 'https://archive.org/services/img/TheGeneral',
    backdropPath: '/mzox4HbcV9W42MH2dB1QsdDVGo3.jpg',
    title: 'The General',
    year: 1926,
    genres: ['Comedy', 'Action'],
    description: 'Buster Keaton’s 1926 silent action-comedy masterpiece about a railroad engineer and his stolen locomotive.',
    itemUrl: 'https://archive.org/details/TheGeneral',
    videoUrl: 'https://archive.org/download/TheGeneral/The_General_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/TheGeneral',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'Documented as public domain on the linked Internet Archive item with a complete feature transfer.',
    attribution: 'The General (1926), directed by Clyde Bruckman and Buster Keaton. Internet Archive copy.',
    runtimeSeconds: 4039,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4 (FastStart)', url: 'https://archive.org/download/TheGeneral/The_General_512kb.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Chase', start: 2000, end: 2030 }, { label: 'Bridge', start: 3900, end: 3930 }]
  },
  {
    id: 'sherlock-jr-1924',
    tmdbId: 992,
    posterUrl: 'https://archive.org/services/img/sherlockjr1924_201909',
    backdropPath: '/tSipsYTp565LkopntX1lZNLPYHP.jpg',
    title: 'Sherlock Jr.',
    year: 1924,
    genres: ['Comedy', 'Mystery'],
    description: 'Buster Keaton’s 1924 surreal silent comedy about a film projectionist who steps straight into the cinema screen.',
    itemUrl: 'https://archive.org/details/sherlockjr1924_201909',
    videoUrl: 'https://archive.org/download/sherlockjr1924_201909/Sherlock%20Jr.%20-%20Buster%20Keaton%20(1924)%20HD%20%5B720p%5D.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/sherlockjr1924_201909',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    rightsNote: 'The Internet Archive item carries Public Domain Mark 1.0 for this 1924 Buster Keaton feature.',
    attribution: 'Sherlock Jr. (1924), directed by and starring Buster Keaton. Internet Archive HD transfer.',
    runtimeSeconds: 2674,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['720p HD MP4 (FastStart)'],
    qualitySources: [
      { label: '720p HD (FastStart)', url: 'https://archive.org/download/sherlockjr1924_201909/Sherlock%20Jr.%20-%20Buster%20Keaton%20(1924)%20HD%20%5B720p%5D.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Into the screen', start: 1200, end: 1230 }, { label: 'Finale', start: 2550, end: 2580 }]
  },
  {
    id: 'phantom-of-the-opera-1925',
    tmdbId: 962,
    posterUrl: 'https://archive.org/services/img/ThePhantomoftheOpera',
    title: 'The Phantom of the Opera',
    year: 1925,
    description: 'Rupert Julian’s 1925 silent horror classic starring Lon Chaney as the masked Phantom beneath the Paris Opera House.',
    itemUrl: 'https://archive.org/details/ThePhantomoftheOpera',
    videoUrl: 'https://archive.org/download/ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/ThePhantomoftheOpera',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 106-minute silent feature transfer.',
    attribution: 'The Phantom of the Opera (1925), starring Lon Chaney. Internet Archive transfer.',
    runtimeSeconds: 6389,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4 (FastStart)', url: 'https://archive.org/download/ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Unmasking', start: 3200, end: 3230 }, { label: 'Finale', start: 6250, end: 6280 }]
  },
  {
    id: 'plan-9-from-outer-space-1959',
    tmdbId: 10513,
    posterUrl: 'https://archive.org/services/img/plan-9-from-outer-space',
    backdropPath: '/9pHCAT1ScILdkhY8ErfOma8W4kB.jpg',
    title: 'Plan 9 from Outer Space',
    year: 1959,
    genres: ['Sci-Fi', 'Horror'],
    description: 'Ed Wood’s 1959 cult sci-fi horror feature starring Bela Lugosi and Maila Nurmi in browser-compatible FastStart MP4.',
    itemUrl: 'https://archive.org/details/plan-9-from-outer-space',
    videoUrl: 'https://archive.org/download/plan-9-from-outer-space/plan-9-from-outer-space.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/plan-9-from-outer-space',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'CC0 1.0 Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    rightsNote: 'The Internet Archive item carries CC0 1.0 Public Domain dedication with a complete 78-minute runtime.',
    attribution: 'Plan 9 from Outer Space (1959), directed by Edward D. Wood Jr. Internet Archive copy.',
    runtimeSeconds: 4700,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)'],
    qualitySources: [
      { label: '480p MP4 (FastStart)', url: 'https://archive.org/download/plan-9-from-outer-space/plan-9-from-outer-space.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/plan-9-from-outer-space/plan-9-from-outer-space.asr.srt' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Graveyard', start: 2200, end: 2230 }, { label: 'Finale', start: 4600, end: 4630 }]
  },
  {
    id: 'cabinet-of-dr-caligari-1920',
    tmdbId: 234,
    posterUrl: 'https://archive.org/services/img/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari',
    backdropPath: '/sLq72hBx8Xs2IISVsZJqgjOd31b.jpg',
    title: 'The Cabinet of Dr. Caligari',
    year: 1920,
    genres: ['Horror', 'Mystery'],
    description: 'Robert Wiene’s 1920 German Expressionist psychological mystery landmark with jagged painted sets and eerie somnambulist twists.',
    itemUrl: 'https://archive.org/details/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari',
    videoUrl: 'https://archive.org/download/thecabinetofdrcaligari/KabinettDesDoktorCaligariDas_512kb.mp4',
    fallbackUrls: ['https://archive.org/download/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari/The_Cabinet_of_Dr._Caligari_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'Documented as public domain on Internet Archive; primary transfer runs 71 minutes with an alternate 51-minute backup copy.',
    attribution: 'Das Cabinet des Dr. Caligari (1920), directed by Robert Wiene. Internet Archive copies.',
    runtimeSeconds: 4298,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['71m Restored MP4', '51m Alternate MP4'],
    qualitySources: [
      { label: '71m Restored MP4', url: 'https://archive.org/download/thecabinetofdrcaligari/KabinettDesDoktorCaligariDas_512kb.mp4' },
      { label: '51m Alternate MP4', url: 'https://archive.org/download/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari/The_Cabinet_of_Dr._Caligari_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English Intertitles', lang: 'en', url: 'https://archive.org/download/thecabinetofdrcaligari/KabinettDesDoktorCaligariDas.srt' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Fairground', start: 1800, end: 1830 }, { label: 'Asylum', start: 4150, end: 4180 }]
  },
  {
    id: 'little-shop-of-horrors-1960',
    tmdbId: 20438,
    posterUrl: 'https://archive.org/services/img/The_Little_Shop_of_Horrors.mpeg',
    title: 'The Little Shop of Horrors',
    year: 1960,
    description: 'Roger Corman’s 1960 dark horror-comedy starring Jonathan Haze and Jack Nicholson about a florist’s man-eating plant.',
    itemUrl: 'https://archive.org/details/The_Little_Shop_of_Horrors.mpeg',
    videoUrl: 'https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors.mp4',
    fallbackUrls: ['https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/The_Little_Shop_of_Horrors.mpeg',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    rightsNote: 'Documented as public domain on the linked Internet Archive item with a complete 72-minute runtime.',
    attribution: 'The Little Shop of Horrors (1960), directed by Roger Corman. Internet Archive MP4 copy.',
    runtimeSeconds: 4351,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4 (FastStart)', url: 'https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors.mp4' },
      { label: '240p MP4 Mirror', url: 'https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors.asr.srt' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Audrey Jr.', start: 2100, end: 2130 }, { label: 'Finale', start: 4250, end: 4280 }]
  },
  {
    id: 'sintel-2010',
    tmdbId: 45745,
    posterUrl: 'https://archive.org/services/img/Sintel',
    title: 'Sintel',
    year: 2010,
    genres: ['Animation', 'Fantasy'],
    description: 'Blender Foundation’s third open movie: a lone traveler crosses desolate lands in search of a young dragon.',
    itemUrl: 'https://archive.org/details/Sintel',
    videoUrl: 'https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4',
    fallbackUrls: ['https://archive.org/download/Sintel/sintel-2048-stereo.mp4'],
    embedUrl: 'https://archive.org/embed/Sintel',
    playerType: 'mp4',
    provider: 'Blender Foundation / Internet Archive',
    rightsLabel: 'CC BY 3.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/',
    rightsNote: 'Released by the Blender Foundation (Durian Open Movie Project) under Creative Commons Attribution 3.0.',
    attribution: '(c) copyright Blender Foundation | www.sintel.org (CC BY 3.0).',
    runtimeSeconds: 888,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['FastStart MP4', '2K Stereo MP4'],
    qualitySources: [
      { label: 'FastStart MP4', url: 'https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4' },
      { label: '2K Stereo MP4', url: 'https://archive.org/download/Sintel/sintel-2048-stereo.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Scales', start: 300, end: 330 }, { label: 'Finale', start: 780, end: 810 }]
  },
  {
    id: 'tears-of-steel-2012',
    tmdbId: 131839,
    posterUrl: 'https://archive.org/services/img/tearsofsteelblendervfxopenmovie800p',
    title: 'Tears of Steel',
    year: 2012,
    genres: ['Sci-Fi', 'Action'],
    description: 'Blender Foundation’s live-action & VFX sci-fi short set in a future Amsterdam under robotic siege.',
    itemUrl: 'https://archive.org/details/tearsofsteelblendervfxopenmovie800p',
    videoUrl: 'https://archive.org/download/tearsofsteelblendervfxopenmovie800p/Tears%20of%20Steel%20-%20Blender%20VFX%20Open%20Movie%20800p.mp4',
    fallbackUrls: ['https://archive.org/download/tweakers006325/tweakers006325.mp4'],
    embedUrl: 'https://archive.org/embed/tearsofsteelblendervfxopenmovie800p',
    playerType: 'mp4',
    provider: 'Blender Foundation / Internet Archive',
    rightsLabel: 'CC BY 3.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/',
    rightsNote: 'Released by the Blender Foundation (Mango Open Movie Project) under Creative Commons Attribution 3.0.',
    attribution: '(c) copyright Blender Foundation | mango.blender.org (CC BY 3.0).',
    runtimeSeconds: 734,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['800p HD MP4 (FastStart)', 'Mirror MP4'],
    qualitySources: [
      { label: '800p HD (FastStart)', url: 'https://archive.org/download/tearsofsteelblendervfxopenmovie800p/Tears%20of%20Steel%20-%20Blender%20VFX%20Open%20Movie%20800p.mp4' },
      { label: 'Mirror MP4', url: 'https://archive.org/download/tweakers006325/tweakers006325.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Bridge Defense', start: 340, end: 370 }, { label: 'Finale', start: 660, end: 690 }]
  },
  {
    id: 'elephants-dream-2006',
    tmdbId: 23570,
    posterUrl: 'https://archive.org/services/img/ElephantsDream',
    title: 'Elephants Dream',
    year: 2006,
    genres: ['Animation', 'Sci-Fi'],
    description: 'The world’s first open movie (Orange Project), an animated sci-fi short exploring Proog and Emo inside a surreal machine.',
    itemUrl: 'https://archive.org/details/ElephantsDream',
    videoUrl: 'https://archive.org/download/ElephantsDream/ed_hd.mp4',
    fallbackUrls: [
      'https://upload.wikimedia.org/wikipedia/commons/0/02/Elephants_Dream%28HQ%29.webm',
      'https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4'
    ],
    embedUrl: 'https://archive.org/embed/ElephantsDream',
    playerType: 'mp4',
    provider: 'Blender Foundation / Internet Archive / Wikimedia',
    rightsLabel: 'CC BY 3.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/us/',
    rightsNote: 'Released by the Blender Foundation and Netherlands Media Art Institute (Orange Open Movie Project) under Creative Commons Attribution.',
    attribution: '(c) copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org.',
    runtimeSeconds: 654,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a / vp8+vorbis',
    moovPosition: 'start',
    availableQualities: ['HD MP4 (FastStart)', 'HQ WebM (VP8/Vorbis)', '512kb MP4'],
    qualitySources: [
      { label: 'HD MP4 (FastStart)', url: 'https://archive.org/download/ElephantsDream/ed_hd.mp4' },
      { label: 'HQ WebM (VP8)', url: 'https://upload.wikimedia.org/wikipedia/commons/0/02/Elephants_Dream%28HQ%29.webm' },
      { label: '512kb MP4', url: 'https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'The Machine', start: 260, end: 290 }, { label: 'Finale', start: 590, end: 620 }]
  },
  {
    id: 'big-buck-bunny-2008',
    tmdbId: 10378,
    posterPath: '/i9jJzvoXET4D9pOkoEwncSdNNER.jpg',
    title: 'Big Buck Bunny',
    year: 2008,
    genres: ['Animation', 'Comedy'],
    description: 'Blender Foundation’s 2008 open-movie animated comedy short in adaptive multi-bitrate HLS and verified WebM/MP4.',
    itemUrl: 'https://peach.blender.org/',
    videoUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    fallbackUrls: [
      'https://upload.wikimedia.org/wikipedia/commons/8/88/Big_Buck_Bunny_alt.webm',
      'https://archive.org/download/BigBuckBunny_328/BigBuckBunny_512kb.mp4'
    ],
    playerType: 'hls',
    provider: 'Blender Foundation / Mux Open Stream / Wikimedia',
    rightsLabel: 'CC BY 3.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/',
    rightsNote: 'Released by the Blender Foundation (Peach Open Movie Project) under Creative Commons Attribution 3.0.',
    attribution: '(c) copyright 2008, Blender Foundation / www.bigbuckbunny.org (CC BY 3.0).',
    runtimeSeconds: 596,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a (HLS) / vp9+opus (WebM)',
    moovPosition: 'start',
    availableQualities: ['Adaptive HLS (.m3u8)', '720p WebM (VP9/Opus)', '240p MP4 Mirror'],
    qualitySources: [
      { label: 'Adaptive HLS (.m3u8)', url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
      { label: '720p WebM (VP9)', url: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Big_Buck_Bunny_alt.webm' },
      { label: '240p MP4 Mirror', url: 'https://archive.org/download/BigBuckBunny_328/BigBuckBunny_512kb.mp4' }
    ],
    countryRestrictions: [],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'The Meadow', start: 240, end: 270 }, { label: 'Finale', start: 540, end: 570 }]
  },
  {
    id: 'trip-to-the-moon',
    title: 'A Trip to the Moon',
    year: 1902,
    genres: ['Sci-Fi', 'Adventure'],
    description: 'A historical silent short by Georges Méliès.',
    itemUrl: 'https://archive.org/details/ATripToTheMoon20Fps',
    videoUrl: 'https://archive.org/download/ATripToTheMoon20Fps/TripToTheMoon20Fps_512kb.mp4',
    fallbackUrls: ['https://archive.org/download/ATripToTheMoon20Fps/TripToTheMoon20Fps.mp4'],
    embedUrl: 'https://archive.org/embed/ATripToTheMoon20Fps',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'CC BY 3.0 · uploader-declared',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/',
    rightsNote: 'The linked Internet Archive item declares CC BY 3.0 for this 20 fps version. Confirm the rights in your territory before reuse.',
    attribution: 'A Trip to the Moon (1902), directed by Georges Méliès. 20 fps version from the linked Internet Archive item; uploader-declared CC BY 3.0.',
    runtimeSeconds: 678,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['240p MP4 (FastStart)', '480p MP4'],
    qualitySources: [
      { label: '240p (FastStart)', url: 'https://archive.org/download/ATripToTheMoon20Fps/TripToTheMoon20Fps_512kb.mp4' },
      { label: '480p', url: 'https://archive.org/download/ATripToTheMoon20Fps/TripToTheMoon20Fps.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'The lunar journey', start: 300, end: 330 }, { label: 'The return', start: 630, end: 660 }]
  },
  {
    id: 'great-train-robbery',
    title: 'The Great Train Robbery',
    year: 1903,
    description: 'An early silent film held as a historical motion-picture copy by the Library of Congress.',
    itemUrl: 'https://www.loc.gov/item/00694220/',
    videoUrl: 'https://archive.org/download/TheGreatTrainRobbery1903/TheGreatTrainRobbery1903.mp4',
    fallbackUrls: ['https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00000765/00000765.mp4'],
    playerType: 'mp4',
    provider: 'Library of Congress / Internet Archive Mirror',
    rightsLabel: 'Rights status and copy completeness require verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection; this catalog record describes its available copy as incomplete.',
    attribution: 'The Great Train Robbery (1903), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 714,
    completeness: 'incomplete',
    contentType: 'short',
    sourceVerified: false,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p FastStart Mirror', 'LOC Archival MP4'],
    qualitySources: [
      { label: '480p Mirror (FastStart)', url: 'https://archive.org/download/TheGreatTrainRobbery1903/TheGreatTrainRobbery1903.mp4' },
      { label: 'LOC Archival MP4', url: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00000765/00000765.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'The train', start: 300, end: 330 }, { label: 'Finale', start: 660, end: 690 }]
  },
  {
    id: 'may-irwin-kiss',
    title: 'May Irwin Kiss',
    year: 1896,
    description: 'An early silent motion-picture film held by the Library of Congress.',
    itemUrl: 'https://www.loc.gov/item/00694131/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00047798/00047798.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'May Irwin Kiss (1896), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 30,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Excerpt 1', start: 0, end: 8 }, { label: 'Excerpt 2', start: 8, end: 18 }, { label: 'Excerpt 3', start: 18, end: 29 }]
  },
  {
    id: 'mckinley-oath',
    title: 'President McKinley Taking the Oath',
    year: 1901,
    description: 'An early silent motion-picture record held by the Library of Congress.',
    itemUrl: 'https://www.loc.gov/item/00694336/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/01906619/01906619.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'President McKinley Taking the Oath (1901), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 44,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Opening', start: 0, end: 12 }, { label: 'The ceremony', start: 12, end: 28 }, { label: 'Closing', start: 28, end: 43 }]
  },
  {
    id: 'san-francisco-earthquake',
    title: 'San Francisco Earthquake and Fire',
    year: 1906,
    description: 'An early documentary motion-picture record of earthquake and fire damage.',
    itemUrl: 'https://www.loc.gov/item/00694425/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00007947/00007947.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'San Francisco Earthquake and Fire (1906), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 720,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Ruins', start: 300, end: 330 }, { label: 'The city', start: 660, end: 690 }]
  },
  {
    id: 'westinghouse-panorama',
    title: 'Panorama of Machine Co. Aisle',
    year: 1904,
    description: 'An early silent motion-picture panorama of a factory aisle.',
    itemUrl: 'https://www.loc.gov/item/96522104/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/westhpp/2122/2122.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'Panorama of Machine Co. Aisle, Westinghouse Co. Works (1904), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 206,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Factory aisle', start: 80, end: 110 }, { label: 'Closing', start: 170, end: 200 }]
  }
];

export const isHttpUrl = (value: string | undefined) => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

export function validateFreeFilmCatalogEntry(film: FreeFilm): boolean {
  const hasStreamUrl = film.playerType === 'embed'
    ? isHttpUrl(film.embedUrl || film.videoUrl)
    : isHttpUrl(film.videoUrl);

  return Boolean(
    film.id.trim() &&
    film.title.trim() &&
    Number.isInteger(film.year) && film.year > 0 &&
    film.description.trim() &&
    isHttpUrl(film.itemUrl) &&
    film.provider.trim() &&
    film.rightsLabel.trim() &&
    isHttpUrl(film.rightsUrl) &&
    film.rightsNote.trim() &&
    film.attribution.trim() &&
    Number.isInteger(film.runtimeSeconds) && film.runtimeSeconds > 0 &&
    film.availableQualities.length > 0 &&
    hasStreamUrl
  );
}

export function isVerifiedFullFeature(film: FreeFilm): boolean {
  const isDirectlyPlayable = film.playerType === 'embed'
    ? isHttpUrl(film.embedUrl || film.videoUrl)
    : isHttpUrl(film.videoUrl);

  return Boolean(
    validateFreeFilmCatalogEntry(film) &&
    film.sourceVerified &&
    film.completeness === 'complete' &&
    film.contentType === 'feature' &&
    film.runtimeSeconds >= 40 * 60 &&
    isDirectlyPlayable &&
    film.rightsUrl.trim()
  );
}

export function isVerifiedShort(film: FreeFilm): boolean {
  const isDirectlyPlayable = film.playerType === 'embed'
    ? isHttpUrl(film.embedUrl || film.videoUrl)
    : isHttpUrl(film.videoUrl);

  return Boolean(
    validateFreeFilmCatalogEntry(film) &&
    film.sourceVerified &&
    film.completeness === 'complete' &&
    film.contentType === 'short' &&
    isDirectlyPlayable &&
    film.rightsUrl.trim()
  );
}

export const normalizeTitle = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function findFreeFilmMatch(film: Film | null | undefined, allFilms: FreeFilm[] = baseFreeFilms): FreeFilm | undefined {
  if (!film || (film.media_type && film.media_type !== 'movie')) return undefined;
  const verified = allFilms.filter(isVerifiedFullFeature);
  const byId = verified.find(entry => entry.tmdbId && entry.tmdbId === film.id);
  if (byId) return byId;

  const filmYear = (film.release_date || '').slice(0, 4);
  if (!/^\d{4}$/.test(filmYear)) return undefined;

  return verified.find(entry =>
    normalizeTitle(entry.title) === normalizeTitle(title(film)) &&
    filmYear === String(entry.year)
  );
}

export function findFreeShortMatch(film: Film | null | undefined, allFilms: FreeFilm[] = baseFreeFilms): FreeFilm | undefined {
  if (!film || (film.media_type && film.media_type !== 'movie')) return undefined;
  const shorts = allFilms.filter(
    entry =>
      validateFreeFilmCatalogEntry(entry) &&
      entry.sourceVerified &&
      entry.contentType === 'short' &&
      isHttpUrl(entry.videoUrl)
  );
  const byId = shorts.find(entry => entry.tmdbId && entry.tmdbId === film.id);
  if (byId) return byId;
  const filmYear = (film.release_date || '').slice(0, 4);
  if (!/^\d{4}$/.test(filmYear)) return undefined;
  return shorts.find(entry =>
    normalizeTitle(entry.title) === normalizeTitle(title(film)) &&
    filmYear === String(entry.year)
  );
}

export function formatRuntime(runtimeSeconds: number): string {
  const safe = Math.max(0, Math.floor(runtimeSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatBytes(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${Math.round(mb)} MB`;
}

export function isPublicDomainClassic(film: FreeFilm): boolean {
  if (!isVerifiedFullFeature(film) && !isVerifiedShort(film)) return false;
  const label = film.rightsLabel.toLowerCase();
  const url = film.rightsUrl.toLowerCase();
  return (
    label.includes('public domain') ||
    label.includes('cc0') ||
    url.includes('/publicdomain/') ||
    film.year <= 1970
  );
}

export function findLocalArchiveRecord(film: Film | null | undefined, allFilms: FreeFilm[] = baseFreeFilms): FreeFilm | undefined {
  if (!film || (film.media_type && film.media_type !== 'movie')) return undefined;
  const byId = allFilms.find(entry => entry.tmdbId && entry.tmdbId === film.id);
  if (byId) return byId;
  const filmYear = (film.release_date || '').slice(0, 4);
  if (!/^\d{4}$/.test(filmYear)) return undefined;
  return allFilms.find(entry =>
    normalizeTitle(entry.title) === normalizeTitle(title(film)) &&
    filmYear === String(entry.year)
  );
}

export const PROVIDER_DIRECTORY_HOSTS = ['themoviedb.org', 'justwatch.com', 'watchmode.com'];

export function isProviderDirectoryUrl(value: string | undefined): boolean {
  if (!isHttpUrl(value)) return false;
  try {
    const host = new URL(value!).hostname.toLowerCase();
    return PROVIDER_DIRECTORY_HOSTS.some(dirHost => host === dirHost || host.endsWith(`.${dirHost}`));
  } catch {
    return false;
  }
}

export function classifyFreeFilmCategory(entry: FreeFilm): CatalogSourceCategory {
  if (!validateFreeFilmCatalogEntry(entry) || !entry.sourceVerified || entry.completeness !== 'complete') {
    return 'unavailable';
  }
  const resolved = resolveFreeFilmSources(entry);
  if (resolved.length === 0) return 'unavailable';
  return resolved[0].kind === 'embed' ? 'embed' : 'direct';
}

export function resolveFreeFilmSources(entry: FreeFilm): ResolvedPlaybackSource[] {
  if (!validateFreeFilmCatalogEntry(entry) || !entry.sourceVerified || entry.completeness !== 'complete') {
    return [];
  }

  const rawDirect: Array<{ url: string; label: string }> = [];
  if (isHttpUrl(entry.videoUrl) && entry.playerType !== 'embed' && !isProviderDirectoryUrl(entry.videoUrl)) {
    rawDirect.push({ url: entry.videoUrl!, label: entry.availableQualities[0] || 'Primary Stream' });
  }
  for (const q of entry.qualitySources || []) {
    if (isHttpUrl(q.url) && !isProviderDirectoryUrl(q.url)) {
      rawDirect.push({ url: q.url, label: q.label || 'Stream Variant' });
    }
  }
  for (const fb of entry.fallbackUrls || []) {
    if (isHttpUrl(fb) && !isProviderDirectoryUrl(fb)) {
      rawDirect.push({ url: fb, label: 'Backup Stream' });
    }
  }

  const seenUrls = new Set<string>();
  const directCandidates: ResolvedPlaybackSource[] = [];
  for (const item of rawDirect) {
    if (seenUrls.has(item.url)) continue;
    seenUrls.add(item.url);
    const fmt = detectStreamFormatLabel(item.url, entry.playerType === 'hls' ? 'hls' : 'mp4');
    if (fmt === 'MP4') {
      directCandidates.push({
        id: `${entry.id}:mp4:${directCandidates.length}`,
        kind: 'mp4',
        url: item.url,
        label: item.label,
        provider: entry.provider,
        priority: 1
      });
    } else if (fmt === 'WEBM') {
      directCandidates.push({
        id: `${entry.id}:webm:${directCandidates.length}`,
        kind: 'webm',
        url: item.url,
        label: item.label,
        provider: entry.provider,
        priority: 2
      });
    } else if (fmt === 'HLS') {
      directCandidates.push({
        id: `${entry.id}:hls:${directCandidates.length}`,
        kind: 'hls',
        url: item.url,
        label: item.label,
        provider: entry.provider,
        priority: 3
      });
    }
  }

  // Strict priority order: 1. MP4 -> 2. WebM -> 3. HLS
  directCandidates.sort((a, b) => a.priority - b.priority);

  const embedCandidates: ResolvedPlaybackSource[] = [];
  const embedTarget = isHttpUrl(entry.embedUrl)
    ? entry.embedUrl!
    : entry.playerType === 'embed' && isHttpUrl(entry.videoUrl)
      ? entry.videoUrl!
      : '';
  if (embedTarget && !isProviderDirectoryUrl(embedTarget) && !seenUrls.has(embedTarget)) {
    embedCandidates.push({
      id: `${entry.id}:embed`,
      kind: 'embed',
      url: embedTarget,
      label: 'Authorized Embedded Player',
      provider: entry.provider,
      priority: 4
    });
  }

  // If entry explicitly sets playerType === 'embed' without direct streams, embed comes first;
  // otherwise direct MP4 -> WebM -> HLS come first, with authorized embed as tier-4 fallback.
  return entry.playerType === 'embed' && directCandidates.length === 0
    ? embedCandidates
    : [...directCandidates, ...embedCandidates];
}

export function classifyFreeFilmEntry(entry: FreeFilm): PlaybackStatus {
  if (isVerifiedFullFeature(entry) || isVerifiedShort(entry)) return 'verified-playable';
  return 'unavailable';
}

export function classifyMoviePlayback(
  film: Film | null | undefined,
  allFilms: FreeFilm[] = baseFreeFilms,
  options?: {
    hasExternalProviders?: boolean;
    primaryProviderName?: string;
    externalProviders?: WatchProvider[];
  }
): PlaybackClassification {
  const safeExternalProviders = (options?.externalProviders || []).map(p => ({
    ...p,
    watch_url: p.watch_url && !isProviderDirectoryUrl(p.watch_url) ? p.watch_url : undefined
  }));

  const fullMatch = findFreeFilmMatch(film, allFilms);
  if (fullMatch) {
    const resolved = resolveFreeFilmSources(fullMatch);
    const primaryKind = resolved[0]?.kind || 'mp4';
    const isEmbedOnly = primaryKind === 'embed';
    return {
      status: 'verified-playable',
      sourceCategory: isEmbedOnly ? 'embed' : 'direct',
      label: isEmbedOnly ? 'Authorized embedded player' : 'Verified playable stream',
      shortLabel: isEmbedOnly ? 'Playable Embed' : 'Play Now',
      actionLabel: 'Play Now',
      playableInPlayer: resolved.length > 0,
      reason: isEmbedOnly
        ? `Authorized embedded player via ${fullMatch.provider}.`
        : `Verified full-length ${primaryKind.toUpperCase()} stream via ${fullMatch.provider}.`,
      verifiedEntry: fullMatch,
      resolvedSources: resolved,
      externalProviders: safeExternalProviders
    };
  }

  const shortMatch = findFreeShortMatch(film, allFilms);
  if (shortMatch) {
    const resolved = resolveFreeFilmSources(shortMatch);
    const primaryKind = resolved[0]?.kind || 'mp4';
    const isEmbedOnly = primaryKind === 'embed';
    return {
      status: 'verified-playable',
      sourceCategory: isEmbedOnly ? 'embed' : 'direct',
      label: isEmbedOnly ? 'Authorized embedded short' : 'Verified open-license short',
      shortLabel: 'Open Short',
      actionLabel: 'Play Now',
      playableInPlayer: resolved.length > 0,
      reason: `Verified open-license ${primaryKind.toUpperCase()} stream via ${shortMatch.provider}.`,
      verifiedEntry: shortMatch,
      resolvedSources: resolved,
      externalProviders: safeExternalProviders
    };
  }

  const unverifiedLocal = findLocalArchiveRecord(film, allFilms);
  if (unverifiedLocal) {
    return {
      status: 'unavailable',
      sourceCategory: 'unavailable',
      label: 'Source unverified or incomplete',
      shortLabel: 'Unavailable',
      actionLabel: 'Currently Unavailable',
      playableInPlayer: false,
      reason: 'Archival copy completeness or rights status is unverified for automated play.',
      resolvedSources: [],
      externalProviders: safeExternalProviders
    };
  }

  if (options?.hasExternalProviders || safeExternalProviders.length > 0) {
    const provName = options?.primaryProviderName || safeExternalProviders[0]?.provider_name;
    return {
      status: 'external-provider',
      sourceCategory: 'provider',
      label: 'Available via authorized external provider',
      shortLabel: provName || 'External Provider',
      actionLabel: provName ? `Watch on ${provName}` : 'Watch on Provider',
      playableInPlayer: false,
      reason: 'Licensed streaming, rental, or purchase offer available on an external provider.',
      resolvedSources: [],
      externalProviders: safeExternalProviders
    };
  }

  return {
    status: 'metadata-only',
    sourceCategory: 'unavailable',
    label: 'Metadata & trailer only',
    shortLabel: 'Info Only',
    actionLabel: 'Currently Unavailable',
    playableInPlayer: false,
    reason: 'No verified in-app stream, authorized embed, or regional provider link is listed.',
    resolvedSources: [],
    externalProviders: []
  };
}

const DEFAULT_GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics'
};

export function getGenreNames(film: Film | null | undefined, genres: Genre[] = [], limit = 2): string[] {
  if (!film) return [];
  if (Array.isArray(film.genres) && film.genres.length > 0) {
    return film.genres.map(g => g.name).filter(Boolean).slice(0, limit);
  }
  const map = new Map<number, string>();
  for (const [k, v] of Object.entries(DEFAULT_GENRE_MAP)) map.set(Number(k), v);
  for (const g of genres) map.set(g.id, g.name);
  const out: string[] = [];
  for (const id of film.genre_ids || []) {
    const label = map.get(id);
    if (label && !out.includes(label)) {
      out.push(label);
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function detectStreamFormatLabel(url: string, fallbackType?: 'mp4' | 'hls' | 'embed'): 'HLS' | 'WEBM' | 'MP4' | 'EMBED' {
  if (fallbackType === 'embed') return 'EMBED';
  const lower = url.toLowerCase();
  if (lower.includes('.m3u8')) return 'HLS';
  if (lower.includes('.webm')) return 'WEBM';
  if (fallbackType === 'hls') return 'HLS';
  return 'MP4';
}

export function getLastSuccessfulSource(filmId: string, validUrls: Set<string>): string {
  if (typeof window === 'undefined' || !filmId) return '';
  try {
    const savedUrl = localStorage.getItem(`aurora-last-good-source:${filmId}`) || '';
    return savedUrl && validUrls.has(savedUrl) ? savedUrl : '';
  } catch {
    return '';
  }
}

export function saveLastSuccessfulSource(filmId: string, url: string): void {
  if (typeof window === 'undefined' || !filmId || !isHttpUrl(url)) return;
  try {
    localStorage.setItem(`aurora-last-good-source:${filmId}`, url);
  } catch {
    // Ignore storage quota errors
  }
}

