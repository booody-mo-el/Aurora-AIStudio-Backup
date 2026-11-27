import type {
  CatalogSourceCategory,
  Film,
  FreeFilm,
  Genre,
  PlaybackClassification,
  PlaybackStatus,
  ResolvedPlaybackSource,
  SourceRuntimeStatus,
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item identifies this 1968 film with Creative Commons Public Domain Mark 1.0 and lists a 95-minute, 50-second runtime. Territorial privacy, publicity, and trademark restrictions may still apply.',
    attribution: 'Night of the Living Dead (1968), George A. Romero. Restored transfer from the linked Internet Archive item.',
    runtimeSeconds: 5750,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item records this feature as public domain and lists a runtime of 1:28:12. Verify territorial restrictions before reuse.',
    attribution: 'His Girl Friday (1940), Howard Hawks, Columbia Pictures. Internet Archive copy.',
    runtimeSeconds: 5292,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item identifies this 1959 feature as public domain with a complete runtime of 1:14:43. Verify territorial restrictions before reuse.',
    attribution: 'House on Haunted Hill (1959), directed by William Castle. Internet Archive MP4 copy.',
    runtimeSeconds: 4483,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item records this 1962 feature as public domain with a complete runtime of 1:23:00. Verify territorial rights before reuse.',
    attribution: 'Carnival of Souls (1962), directed by Herk Harvey. Internet Archive MP4 copy.',
    runtimeSeconds: 4980,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
    genres: ['Horror', 'Sci-Fi'],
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The linked Internet Archive items carry Public Domain Mark 1.0 / Public Domain status with a complete 74-minute runtime in browser-compatible H.264/AAC FastStart MP4 encodings. Territorial restrictions may still apply outside the United States.',
    attribution: 'The Giant Gila Monster (1959), Ray Kellogg. Verified H.264/AAC public-domain transfers from Internet Archive.',
    runtimeSeconds: 4466,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item carries Creative Commons Public Domain Mark 1.0 and lists a complete 113-minute runtime. Verify territorial restrictions before reuse.',
    attribution: 'Charade (1963), directed by Stanley Donen, starring Cary Grant & Audrey Hepburn. Public domain Internet Archive transfer.',
    runtimeSeconds: 6785,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'de',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released in 1922 and documented as public domain on Internet Archive. Complete 93-minute feature transfer in FastStart H.264 MP4.',
    attribution: 'Nosferatu, eine Symphonie des Grauens (1922), directed by F.W. Murnau. Internet Archive restored transfer.',
    runtimeSeconds: 5602,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on the linked Internet Archive item with a complete feature transfer.',
    attribution: 'The General (1926), directed by Clyde Bruckman and Buster Keaton. Internet Archive copy.',
    runtimeSeconds: 4039,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item carries Public Domain Mark 1.0 for this 1924 Buster Keaton feature.',
    attribution: 'Sherlock Jr. (1924), directed by and starring Buster Keaton. Internet Archive HD transfer.',
    runtimeSeconds: 2674,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
    genres: ['Horror', 'Drama'],
    description: 'Rupert Julian’s 1925 silent horror classic starring Lon Chaney as the masked Phantom beneath the Paris Opera House.',
    itemUrl: 'https://archive.org/details/ThePhantomoftheOpera',
    videoUrl: 'https://archive.org/download/ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/ThePhantomoftheOpera',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 106-minute silent feature transfer.',
    attribution: 'The Phantom of the Opera (1925), starring Lon Chaney. Internet Archive transfer.',
    runtimeSeconds: 6389,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The Internet Archive item carries CC0 1.0 Public Domain dedication with a complete 78-minute runtime.',
    attribution: 'Plan 9 from Outer Space (1959), directed by Edward D. Wood Jr. Internet Archive copy.',
    runtimeSeconds: 4700,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'de',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive; primary transfer runs 71 minutes with an alternate 51-minute backup copy.',
    attribution: 'Das Cabinet des Dr. Caligari (1920), directed by Robert Wiene. Internet Archive copies.',
    runtimeSeconds: 4298,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
    genres: ['Comedy', 'Horror'],
    description: 'Roger Corman’s 1960 dark horror-comedy starring Jonathan Haze and Jack Nicholson about a florist’s man-eating plant.',
    itemUrl: 'https://archive.org/details/The_Little_Shop_of_Horrors.mpeg',
    videoUrl: 'https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors.mp4',
    fallbackUrls: ['https://archive.org/download/The_Little_Shop_of_Horrors.mpeg/The_Little_Shop_of_Horrors_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/The_Little_Shop_of_Horrors.mpeg',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on the linked Internet Archive item with a complete 72-minute runtime.',
    attribution: 'The Little Shop of Horrors (1960), directed by Roger Corman. Internet Archive MP4 copy.',
    runtimeSeconds: 4351,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by the Blender Foundation (Durian Open Movie Project) under Creative Commons Attribution 3.0.',
    attribution: '(c) copyright Blender Foundation | www.sintel.org (CC BY 3.0).',
    runtimeSeconds: 888,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by the Blender Foundation (Mango Open Movie Project) under Creative Commons Attribution 3.0.',
    attribution: '(c) copyright Blender Foundation | mango.blender.org (CC BY 3.0).',
    runtimeSeconds: 734,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by the Blender Foundation and Netherlands Media Art Institute (Orange Open Movie Project) under Creative Commons Attribution.',
    attribution: '(c) copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org.',
    runtimeSeconds: 654,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by the Blender Foundation (Peach Open Movie Project) under Creative Commons Attribution 3.0.',
    attribution: '(c) copyright 2008, Blender Foundation / www.bigbuckbunny.org (CC BY 3.0).',
    runtimeSeconds: 596,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'fr',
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
    licenseCompatibility: 'verified-open',
    rightsNote: 'The linked Internet Archive item declares CC BY 3.0 for this 20 fps version. Confirm the rights in your territory before reuse.',
    attribution: 'A Trip to the Moon (1902), directed by Georges Méliès. 20 fps version from the linked Internet Archive item; uploader-declared CC BY 3.0.',
    runtimeSeconds: 678,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2025-01-15T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['240p MP4 (FastStart)', '480p MP4'],
    qualitySources: [
      { label: '240p (FastStart)', url: 'https://archive.org/download/ATripToTheMoon20Fps/TripToTheMoon20Fps_512kb.mp4' },
      { label: '480p', url: 'https://archive.org/download/ATripToTheMoon20Fps/TripToTheMoon20Fps.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'The lunar journey', start: 300, end: 330 }, { label: 'The return', start: 630, end: 660 }]
  },
  // --- Newly Verified Public-Domain Features & Open-License Shorts (2026-11 Expansion) ---
  {
    id: 'detour-1945',
    tmdbId: 20367,
    posterPath: '/gJb9HRAs1V4bA0VKsWpT6mhv2RT.jpg',
    backdropPath: '/uGOKN4VeCsf249zypWfaAzfTxAB.jpg',
    title: 'Detour',
    year: 1945,
    language: 'en',
    genres: ['Crime', 'Drama', 'Thriller'],
    description: 'Edgar G. Ulmer’s stark 1945 film noir following a hitchhiking pianist whose bad luck spirals out of control across America.',
    itemUrl: 'https://archive.org/details/Detour',
    videoUrl: 'https://archive.org/download/Detour/Detour.mp4',
    fallbackUrls: ['https://archive.org/download/Detour/Detour_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/Detour',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on the linked Internet Archive item with a complete 67-minute transfer.',
    attribution: 'Detour (1945), directed by Edgar G. Ulmer, PRC Pictures. Internet Archive verified MP4 copy.',
    runtimeSeconds: 4058,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/Detour/Detour.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/Detour/Detour_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/Detour/Detour.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Desert Highway', start: 2000, end: 2030 }, { label: 'Finale', start: 3980, end: 4010 }]
  },
  {
    id: 'scarlet-street-1945',
    tmdbId: 17058,
    posterPath: '/eGEDor1BWSQGaLtOntPHUSqNzRC.jpg',
    backdropPath: '/g0phljbAcccz7bkSZpFEPVLuIRP.jpg',
    title: 'Scarlet Street',
    year: 1945,
    language: 'en',
    genres: ['Crime', 'Drama'],
    description: 'Fritz Lang’s 1945 noir starring Edward G. Robinson and Joan Bennett about a mild cashier lured into deception and murder.',
    itemUrl: 'https://archive.org/details/ScarletStreet',
    videoUrl: 'https://archive.org/download/ScarletStreet/Scarlet_Street.mp4',
    fallbackUrls: ['https://archive.org/download/ScarletStreet/Scarlet_Street_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/ScarletStreet',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 101-minute transfer.',
    attribution: 'Scarlet Street (1945), directed by Fritz Lang. Internet Archive verified MP4 copy.',
    runtimeSeconds: 6086,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/ScarletStreet/Scarlet_Street.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/ScarletStreet/Scarlet_Street_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/ScarletStreet/Scarlet_Street.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Studio', start: 3000, end: 3030 }, { label: 'Finale', start: 5980, end: 6010 }]
  },
  {
    id: 'the-stranger-1946',
    tmdbId: 20246,
    posterPath: '/bzjoPScBLUWpSu10m3GbSbSwVhS.jpg',
    backdropPath: '/osCupz9uxvUoca6aqSSkns1UnlQ.jpg',
    title: 'The Stranger',
    year: 1946,
    language: 'en',
    genres: ['Thriller', 'Crime'],
    description: 'Orson Welles directs and stars alongside Edward G. Robinson and Loretta Young in a cat-and-mouse noir set in a quiet Connecticut town.',
    itemUrl: 'https://archive.org/details/TheStranger_0',
    videoUrl: 'https://archive.org/download/TheStranger_0/The_Stranger.mp4',
    fallbackUrls: ['https://archive.org/download/TheStranger_0/The_Stranger_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/TheStranger_0',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 91-minute runtime.',
    attribution: 'The Stranger (1946), directed by Orson Welles. Internet Archive verified MP4 copy.',
    runtimeSeconds: 5473,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/TheStranger_0/The_Stranger.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/TheStranger_0/The_Stranger_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/TheStranger_0/The_Stranger.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Clock Tower', start: 2700, end: 2730 }, { label: 'Finale', start: 5380, end: 5410 }]
  },
  {
    id: 'the-last-man-on-earth-1964',
    tmdbId: 21159,
    posterPath: '/tnBdjQsYS0bvfrrL6PdexThqtUE.jpg',
    backdropPath: '/qkfmLksQuZmuiMpgUlz1IvjTuMy.jpg',
    title: 'The Last Man on Earth',
    year: 1964,
    language: 'en',
    genres: ['Sci-Fi', 'Horror', 'Drama'],
    description: 'Vincent Price stars as Dr. Robert Morgan in the first screen adaptation of Richard Matheson’s post-apocalyptic novel I Am Legend.',
    itemUrl: 'https://archive.org/details/TheLastManOnEarth_72',
    videoUrl: 'https://archive.org/download/TheLastManOnEarth_72/the_last_man_on_earth.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/TheLastManOnEarth_72',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'CC0 1.0 Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Carries CC0 1.0 Public Domain dedication on Internet Archive with a complete 86-minute runtime.',
    attribution: 'The Last Man on Earth (1964), starring Vincent Price. Internet Archive CC0 copy.',
    runtimeSeconds: 5190,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/TheLastManOnEarth_72/the_last_man_on_earth.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'After Dusk', start: 2550, end: 2580 }, { label: 'Finale', start: 5100, end: 5130 }]
  },
  {
    id: 'dementia-13-1963',
    tmdbId: 28503,
    posterPath: '/aLv5491Q11zhIZbpqz7rnRZkSLZ.jpg',
    backdropPath: '/z2ZiFPibdguCYJBN9rZeHCMHxcO.jpg',
    title: 'Dementia 13',
    year: 1963,
    language: 'en',
    genres: ['Horror', 'Mystery', 'Thriller'],
    description: 'Francis Ford Coppola’s 1963 gothic psychological thriller set inside a bereaved family’s haunted Irish estate.',
    itemUrl: 'https://archive.org/details/dementia-13-1963_202312',
    videoUrl: 'https://archive.org/download/dementia-13-1963_202312/Dementia%2013%20(1963).mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/dementia-13-1963_202312',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Carries Public Domain Mark 1.0 on Internet Archive with a complete 75-minute feature copy.',
    attribution: 'Dementia 13 (1963), directed by Francis Ford Coppola. Internet Archive verified MP4 copy.',
    runtimeSeconds: 4496,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['HD MP4 (FastStart)'],
    qualitySources: [
      { label: 'HD MP4', url: 'https://archive.org/download/dementia-13-1963_202312/Dementia%2013%20(1963).mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Estate', start: 2200, end: 2230 }, { label: 'Finale', start: 4420, end: 4450 }]
  },
  {
    id: 'the-terror-1963',
    tmdbId: 31655,
    posterPath: '/7ls64LquXB0nc5MkJFWyWaXlBLj.jpg',
    backdropPath: '/yZ0dExpNW44xrpOG6qHwLV8pq3P.jpg',
    title: 'The Terror',
    year: 1963,
    language: 'en',
    genres: ['Horror', 'Mystery'],
    description: 'Roger Corman’s gothic castle mystery starring Boris Karloff and Jack Nicholson along a tempestuous Baltic coast.',
    itemUrl: 'https://archive.org/details/TheTerror1963',
    videoUrl: 'https://archive.org/download/TheTerror1963/TheTerror_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/TheTerror1963',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'CC0 1.0 Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Carries CC0 1.0 Public Domain dedication on Internet Archive with a complete 79-minute copy.',
    attribution: 'The Terror (1963), directed by Roger Corman. Internet Archive CC0 copy.',
    runtimeSeconds: 4743,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/TheTerror1963/TheTerror_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Castle', start: 2350, end: 2380 }, { label: 'Finale', start: 4650, end: 4680 }]
  },
  {
    id: 'and-then-there-were-none-1945',
    tmdbId: 4886,
    posterPath: '/maV1jQZ58NZIjwRbdtmRcaW3fZo.jpg',
    backdropPath: '/anyaK6Ab3g2FQyXpTI36rAWRQsw.jpg',
    title: 'And Then There Were None',
    year: 1945,
    language: 'en',
    genres: ['Crime', 'Drama', 'Mystery'],
    description: 'René Clair’s acclaimed 1945 Agatha Christie adaptation in which ten strangers are isolated on an island by an unseen host.',
    itemUrl: 'https://archive.org/details/and-then-there-were-none-1945_202309',
    videoUrl: 'https://archive.org/download/and-then-there-were-none-1945_202309/And%20Then%20There%20Were%20None%20(1945).ia.mp4',
    fallbackUrls: ['https://archive.org/download/and-then-there-were-none-1945_202309/And%20Then%20There%20Were%20None%20(1945).mp4'],
    embedUrl: 'https://archive.org/embed/and-then-there-were-none-1945_202309',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Carries Public Domain Mark 1.0 on Internet Archive with a complete 97-minute runtime.',
    attribution: 'And Then There Were None (1945), directed by René Clair. Internet Archive verified MP4 copy.',
    runtimeSeconds: 5819,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['HD MP4 (FastStart)', 'Archive Mirror MP4'],
    qualitySources: [
      { label: 'HD MP4', url: 'https://archive.org/download/and-then-there-were-none-1945_202309/And%20Then%20There%20Were%20None%20(1945).ia.mp4' },
      { label: 'Mirror MP4', url: 'https://archive.org/download/and-then-there-were-none-1945_202309/And%20Then%20There%20Were%20None%20(1945).mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Dinner', start: 2800, end: 2830 }, { label: 'Finale', start: 5720, end: 5750 }]
  },
  {
    id: 'battleship-potemkin-1925',
    tmdbId: 643,
    posterPath: '/hZmsRLsCnE9Zshf1YJONUpCOhds.jpg',
    backdropPath: '/3RH61Z7BP3f215936PJBEG2qQrT.jpg',
    title: 'Battleship Potemkin',
    year: 1925,
    language: 'ru',
    genres: ['Drama', 'History', 'War'],
    description: 'Sergei Eisenstein’s 1925 montage landmark dramatizing the 1905 naval mutiny and Odessa Steps sequence.',
    itemUrl: 'https://archive.org/details/BattleshipPotemkin',
    videoUrl: 'https://archive.org/download/BattleshipPotemkin/Battleship_Potemkin_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/BattleshipPotemkin',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 73-minute runtime.',
    attribution: 'Bronenosets Potyomkin / Battleship Potemkin (1925), Sergei Eisenstein. Internet Archive MP4 copy.',
    runtimeSeconds: 4381,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/BattleshipPotemkin/Battleship_Potemkin_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Odessa Steps', start: 2900, end: 2930 }, { label: 'Finale', start: 4300, end: 4330 }]
  },
  {
    id: 'man-with-a-movie-camera-1929',
    tmdbId: 26317,
    posterPath: '/vJgAdgJWX54v0oXfIvhwjlZnmgn.jpg',
    backdropPath: '/xPuGtHPc1aADsfXds87noXVz2Hh.jpg',
    title: 'Man with a Movie Camera',
    year: 1929,
    language: 'ru',
    genres: ['Documentary'],
    description: 'Dziga Vertov’s groundbreaking 1929 silent documentary symphony celebrating urban motion and cinematic editing.',
    itemUrl: 'https://archive.org/details/ChelovekskinoapparatomManWithAMovieCamera',
    videoUrl: 'https://archive.org/download/ChelovekskinoapparatomManWithAMovieCamera/Chelovek_s_kino-apparatom_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/ChelovekskinoapparatomManWithAMovieCamera',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 67-minute transfer.',
    attribution: 'Chelovek s kinoapparatom (1929), directed by Dziga Vertov. Internet Archive MP4 copy.',
    runtimeSeconds: 4009,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/ChelovekskinoapparatomManWithAMovieCamera/Chelovek_s_kino-apparatom_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'City Rhythm', start: 2000, end: 2030 }, { label: 'Finale', start: 3920, end: 3950 }]
  },
  {
    id: 'cyrano-de-bergerac-1950',
    tmdbId: 43386,
    posterPath: '/l4JFOXslwb90opz8xozfIhPke8z.jpg',
    backdropPath: '/sI0ISjxKLbRZwaY5mjUI8SdJeME.jpg',
    title: 'Cyrano de Bergerac',
    year: 1950,
    language: 'en',
    genres: ['Romance', 'Drama', 'Adventure'],
    description: 'José Ferrer delivers his Academy Award-winning performance as the poetic, quick-bladed 17th-century swordsman.',
    itemUrl: 'https://archive.org/details/Cyrano_DeBergerac',
    videoUrl: 'https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac.mp4',
    fallbackUrls: ['https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/Cyrano_DeBergerac',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 113-minute feature transfer.',
    attribution: 'Cyrano de Bergerac (1950), starring José Ferrer. Internet Archive verified MP4 copy.',
    runtimeSeconds: 6773,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/Cyrano_DeBergerac/Cyrano_De_Bergerac.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Balcony', start: 3300, end: 3330 }, { label: 'Finale', start: 6680, end: 6710 }]
  },
  {
    id: 'meet-john-doe-1941',
    tmdbId: 32574,
    posterPath: '/dnBZbFE2OGlTGNGBVTn6t83tJtd.jpg',
    backdropPath: '/fy2hkQgAWj1st3FWBzqc27JlytC.jpg',
    title: 'Meet John Doe',
    year: 1941,
    language: 'en',
    genres: ['Drama', 'Comedy', 'Romance'],
    description: 'Frank Capra’s 1941 classic starring Gary Cooper and Barbara Stanwyck as a fake protest letter ignites a national movement.',
    itemUrl: 'https://archive.org/details/meet_john_doe',
    videoUrl: 'https://archive.org/download/meet_john_doe/meet_john_doe.mp4',
    fallbackUrls: ['https://archive.org/download/meet_john_doe/meet_john_doe_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/meet_john_doe',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 123-minute runtime.',
    attribution: 'Meet John Doe (1941), directed by Frank Capra. Internet Archive verified MP4 copy.',
    runtimeSeconds: 7371,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/meet_john_doe/meet_john_doe.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/meet_john_doe/meet_john_doe_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/meet_john_doe/meet_john_doe.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Radio Speech', start: 3600, end: 3630 }, { label: 'Finale', start: 7280, end: 7310 }]
  },
  {
    id: 'suddenly-1954',
    tmdbId: 18398,
    posterPath: '/v0eQfRMVJtvEkaJjBsSrd6ri1UI.jpg',
    backdropPath: '/mxW3h5E71IOnctX65wRWBTqwm5i.jpg',
    title: 'Suddenly',
    year: 1954,
    language: 'en',
    genres: ['Crime', 'Thriller'],
    description: 'Frank Sinatra plays a chilling assassin who takes a small-town family hostage overlooking a train depot.',
    itemUrl: 'https://archive.org/details/suddenly',
    videoUrl: 'https://archive.org/download/suddenly/suddenly.mp4',
    fallbackUrls: ['https://archive.org/download/suddenly/suddenly_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/suddenly',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 75-minute feature transfer.',
    attribution: 'Suddenly (1954), directed by Lewis Allen, starring Frank Sinatra. Internet Archive MP4 copy.',
    runtimeSeconds: 4534,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/suddenly/suddenly.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/suddenly/suddenly_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/suddenly/suddenly.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Standoff', start: 2250, end: 2280 }, { label: 'Finale', start: 4460, end: 4490 }]
  },
  {
    id: 'kansas-city-confidential-1952',
    tmdbId: 21296,
    posterPath: '/2RcTYPzsR0QfN5d8g3HjIkIqcbg.jpg',
    backdropPath: '/z9Hs1wbcJycRL0y0QOr3CNZw48K.jpg',
    title: 'Kansas City Confidential',
    year: 1952,
    language: 'en',
    genres: ['Crime', 'Thriller'],
    description: 'Phil Karlson’s taut heist noir about an ex-con framed for a masked armored-car robbery who hunts down the real syndicate.',
    itemUrl: 'https://archive.org/details/kansascityconfidencial',
    videoUrl: 'https://archive.org/download/kansascityconfidencial/kansascityconfidencial.mp4',
    fallbackUrls: ['https://archive.org/download/kansascityconfidencial/kansascityconfidencial_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/kansascityconfidencial',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 99-minute runtime.',
    attribution: 'Kansas City Confidential (1952), directed by Phil Karlson. Internet Archive verified MP4 copy.',
    runtimeSeconds: 5941,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/kansascityconfidencial/kansascityconfidencial.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/kansascityconfidencial/kansascityconfidencial_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/kansascityconfidencial/kansascityconfidencial.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Baja', start: 2950, end: 2980 }, { label: 'Finale', start: 5850, end: 5880 }]
  },
  {
    id: 'the-red-house-1947',
    tmdbId: 30162,
    posterPath: '/9BBdps0PfYccltNvVJGq1siip4D.jpg',
    backdropPath: '/wzBmxfGWQH5v6xhI6T8jgkDVGwc.jpg',
    title: 'The Red House',
    year: 1947,
    language: 'en',
    genres: ['Mystery', 'Thriller', 'Drama'],
    description: 'Delmer Daves’ atmospheric psychological noir starring Edward G. Robinson as a farmer guarding a dark secret deep in the woods.',
    itemUrl: 'https://archive.org/details/TheRedHouse',
    videoUrl: 'https://archive.org/download/TheRedHouse/The_Red_House.mp4',
    fallbackUrls: ['https://archive.org/download/TheRedHouse/The_Red_House_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/TheRedHouse',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 100-minute feature copy.',
    attribution: 'The Red House (1947), directed by Delmer Daves. Internet Archive verified MP4 copy.',
    runtimeSeconds: 6005,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/TheRedHouse/The_Red_House.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/TheRedHouse/The_Red_House_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/TheRedHouse/The_Red_House.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'The Woods', start: 3000, end: 3030 }, { label: 'Finale', start: 5900, end: 5930 }]
  },
  {
    id: 'impact-1949',
    tmdbId: 25503,
    posterPath: '/tNF03oWEefF5dImf0uOt1QgYdew.jpg',
    backdropPath: '/bMKU5vxYx2nhGW45IXFKfRu0n5Z.jpg',
    title: 'Impact',
    year: 1949,
    language: 'en',
    genres: ['Thriller', 'Drama', 'Mystery'],
    description: 'An industrialist who survives his wife’s murder plot assumes a new identity in rural Idaho before facing a shocking trial.',
    itemUrl: 'https://archive.org/details/impact',
    videoUrl: 'https://archive.org/download/impact/impact.mp4',
    fallbackUrls: ['https://archive.org/download/impact/impact_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/impact',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 109-minute runtime.',
    attribution: 'Impact (1949), directed by Arthur Lubin. Internet Archive verified MP4 copy.',
    runtimeSeconds: 6578,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/impact/impact.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/impact/impact_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/impact/impact.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Larkspur', start: 3250, end: 3280 }, { label: 'Finale', start: 6480, end: 6510 }]
  },
  {
    id: 'royal-wedding-1951',
    tmdbId: 18646,
    posterPath: '/5hOyBgsmSApFl10ZfaYxUTQu5Ze.jpg',
    backdropPath: '/iBVKjk68mfOZNW0TtymZj00g7Qv.jpg',
    title: 'Royal Wedding',
    year: 1951,
    language: 'en',
    genres: ['Music', 'Comedy', 'Romance'],
    description: 'Fred Astaire and Jane Powell star as brother-and-sister stage performers touring London during the 1947 royal wedding.',
    itemUrl: 'https://archive.org/details/royal_wedding',
    videoUrl: 'https://archive.org/download/royal_wedding/royal_wedding.mp4',
    fallbackUrls: ['https://archive.org/download/royal_wedding/royal_wedding_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/royal_wedding',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 91-minute feature copy.',
    attribution: 'Royal Wedding (1951), directed by Stanley Donen. Internet Archive verified MP4 copy.',
    runtimeSeconds: 5497,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/royal_wedding/royal_wedding.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/royal_wedding/royal_wedding_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/royal_wedding/royal_wedding.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Ceiling Dance', start: 2700, end: 2730 }, { label: 'Finale', start: 5400, end: 5430 }]
  },
  {
    id: 'the-little-princess-1939',
    tmdbId: 26531,
    posterPath: '/cnMSURyv7R6gjmUm5SYdTxXLzIO.jpg',
    backdropPath: '/4kuSBzDdBoxqyavbojaYNOrWi1X.jpg',
    title: 'The Little Princess',
    year: 1939,
    language: 'en',
    genres: ['Family', 'Drama'],
    description: 'Shirley Temple’s beloved 1939 Technicolor family drama set in Victorian London during the Boer War.',
    itemUrl: 'https://archive.org/details/little_princess',
    videoUrl: 'https://archive.org/download/little_princess/little_princess.mp4',
    fallbackUrls: ['https://archive.org/download/little_princess/little_princess_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/little_princess',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 93-minute runtime.',
    attribution: 'The Little Princess (1939), directed by Walter Lang. Internet Archive verified MP4 copy.',
    runtimeSeconds: 5566,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/little_princess/little_princess.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/little_princess/little_princess_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/little_princess/little_princess.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Hospital', start: 2750, end: 2780 }, { label: 'Finale', start: 5480, end: 5510 }]
  },
  {
    id: 'santa-claus-conquers-the-martians-1964',
    tmdbId: 32307,
    posterPath: '/f8lxrcMx98AuvlLSb2hPkz0CuH0.jpg',
    backdropPath: '/5f1Li4gdAa16VEwTePZIQ29kPrg.jpg',
    title: 'Santa Claus Conquers the Martians',
    year: 1964,
    language: 'en',
    genres: ['Comedy', 'Fantasy', 'Sci-Fi'],
    description: 'The campy 1964 sci-fi holiday cult favorite in which Martians abduct Santa Claus to bring cheer to Mars.',
    itemUrl: 'https://archive.org/details/SantaClausConquersTheMartians1964_201705',
    videoUrl: 'https://archive.org/download/SantaClausConquersTheMartians1964_201705/Santa%20Claus%20Conquers%20the%20Martians%20(1964).mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/SantaClausConquersTheMartians1964_201705',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain Mark 1.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Carries Public Domain Mark 1.0 on Internet Archive with a complete 80-minute runtime.',
    attribution: 'Santa Claus Conquers the Martians (1964), directed by Nicholas Webster. Internet Archive copy.',
    runtimeSeconds: 4812,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/SantaClausConquersTheMartians1964_201705/Santa%20Claus%20Conquers%20the%20Martians%20(1964).mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Mars Workshop', start: 2400, end: 2430 }, { label: 'Finale', start: 4720, end: 4750 }]
  },
  {
    id: 'white-zombie-1932',
    tmdbId: 26860,
    posterPath: '/s5DnfWHGeCExlweIFF4JOHKyx3H.jpg',
    backdropPath: '/9tcIzvTfIYkoxjLiTcaXdMwfzT6.jpg',
    title: 'White Zombie',
    year: 1932,
    language: 'en',
    genres: ['Horror'],
    description: 'Bela Lugosi stars as the sinister voodoo master Murder Legendre in Victor Halperin’s 1932 pre-Code horror classic.',
    itemUrl: 'https://archive.org/details/white_zombie',
    videoUrl: 'https://archive.org/download/white_zombie/white_zombie.mp4',
    fallbackUrls: ['https://archive.org/download/white_zombie/white_zombie_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/white_zombie',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 65-minute feature transfer.',
    attribution: 'White Zombie (1932), directed by Victor Halperin, starring Bela Lugosi. Internet Archive MP4 copy.',
    runtimeSeconds: 3920,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/white_zombie/white_zombie.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/white_zombie/white_zombie_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/white_zombie/white_zombie.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Sugar Mill', start: 1950, end: 1980 }, { label: 'Finale', start: 3840, end: 3870 }]
  },
  {
    id: 'a-star-is-born-1937',
    tmdbId: 22692,
    posterPath: '/90EfCmXXWOs5dy7rHTNvGT9T8Kz.jpg',
    backdropPath: '/mBgYaGRKpZq4EPLkgq66kKJvp0d.jpg',
    title: 'A Star Is Born',
    year: 1937,
    language: 'en',
    genres: ['Drama', 'Romance'],
    description: 'Janet Gaynor and Fredric March headline William A. Wellman’s Technicolor Hollywood drama about rising fame and fading stardom.',
    itemUrl: 'https://archive.org/details/AStarIsBorn',
    videoUrl: 'https://archive.org/download/AStarIsBorn/AStarIsBorn.mp4',
    fallbackUrls: ['https://archive.org/download/AStarIsBorn/AStarIsBorn_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/AStarIsBorn',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 111-minute runtime.',
    attribution: 'A Star Is Born (1937), directed by William A. Wellman. Internet Archive verified MP4 copy.',
    runtimeSeconds: 6653,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/AStarIsBorn/AStarIsBorn.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/AStarIsBorn/AStarIsBorn_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Premiere', start: 3300, end: 3330 }, { label: 'Finale', start: 6560, end: 6590 }]
  },
  {
    id: 'my-man-godfrey-1936',
    tmdbId: 13562,
    posterPath: '/wtfOW7fIxBZWY78rvUoPpWhMSiR.jpg',
    backdropPath: '/96cNUk1Uj8fQcmbOTnpBauUdqzC.jpg',
    title: 'My Man Godfrey',
    year: 1936,
    language: 'en',
    genres: ['Comedy', 'Romance'],
    description: 'William Powell and Carole Lombard shine in Gregory La Cava’s beloved Depression-era screwball comedy.',
    itemUrl: 'https://archive.org/details/MyManGodfrey1936',
    videoUrl: 'https://archive.org/download/MyManGodfrey1936/MyManGodfrey1936.mp4',
    fallbackUrls: ['https://archive.org/download/MyManGodfrey1936/MyManGodfrey1936_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/MyManGodfrey1936',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 95-minute runtime.',
    attribution: 'My Man Godfrey (1936), directed by Gregory La Cava. Internet Archive verified MP4 copy.',
    runtimeSeconds: 5687,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/MyManGodfrey1936/MyManGodfrey1936.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/MyManGodfrey1936/MyManGodfrey1936_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Dinner Party', start: 2800, end: 2830 }, { label: 'Finale', start: 5600, end: 5630 }]
  },
  {
    id: 'steamboat-bill-jr-1928',
    tmdbId: 25768,
    posterPath: '/zygJMsmXxeyDc1N67OCZc8xtq4I.jpg',
    backdropPath: '/kmZjw9hbo8ErovofQvPB21HRyRf.jpg',
    title: 'Steamboat Bill, Jr.',
    year: 1928,
    language: 'en',
    genres: ['Comedy', 'Romance', 'Action'],
    description: 'Buster Keaton’s iconic 1928 silent comedy featuring the famous falling-house-facade cyclone stunt.',
    itemUrl: 'https://archive.org/details/steamboat_bill_ipod',
    videoUrl: 'https://archive.org/download/steamboat_bill_ipod/steamboat_bill_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/steamboat_bill_ipod',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 69-minute silent feature transfer.',
    attribution: 'Steamboat Bill, Jr. (1928), starring Buster Keaton. Internet Archive MP4 copy.',
    runtimeSeconds: 4148,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/steamboat_bill_ipod/steamboat_bill_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Cyclone', start: 2900, end: 2930 }, { label: 'Finale', start: 4060, end: 4090 }]
  },
  {
    id: 'the-bat-1959',
    tmdbId: 35813,
    posterPath: '/78PVHYnadZ0e2BkBBSNonMZvViB.jpg',
    backdropPath: '/8ydivJF1pFmfHRzrvq1DU1esGpx.jpg',
    title: 'The Bat',
    year: 1959,
    language: 'en',
    genres: ['Horror', 'Mystery', 'Thriller'],
    description: 'Vincent Price and Agnes Moorehead headline a masked-killer old-dark-house whodunit full of hidden fortunes.',
    itemUrl: 'https://archive.org/details/The_Bat_Vincent_Price',
    videoUrl: 'https://archive.org/download/The_Bat_Vincent_Price/The_Bat_24fps_512kb.mp4',
    fallbackUrls: ['https://archive.org/download/The_Bat_Vincent_Price/The_Bat_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/The_Bat_Vincent_Price',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 81-minute transfer.',
    attribution: 'The Bat (1959), directed by Crane Wilbur, starring Vincent Price. Internet Archive MP4 copy.',
    runtimeSeconds: 4896,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['24fps MP4 (FastStart)', 'Mirror MP4'],
    qualitySources: [
      { label: '24fps MP4', url: 'https://archive.org/download/The_Bat_Vincent_Price/The_Bat_24fps_512kb.mp4' },
      { label: 'Mirror MP4', url: 'https://archive.org/download/The_Bat_Vincent_Price/The_Bat_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/The_Bat_Vincent_Price/The_Bat.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Mansion', start: 2400, end: 2430 }, { label: 'Finale', start: 4800, end: 4830 }]
  },
  {
    id: 'mclintock-1963',
    tmdbId: 15263,
    posterPath: '/qRVKTwagLaJfqODKnCSlHofqMsU.jpg',
    backdropPath: '/cPAabDXqphKbEa8uCNb4uqATGwP.jpg',
    title: 'McLintock!',
    year: 1963,
    language: 'en',
    genres: ['Western', 'Comedy'],
    description: 'John Wayne and Maureen O’Hara star in Andrew V. McLaglen’s boisterous Western comedy.',
    itemUrl: 'https://archive.org/details/mclintok_widescreen',
    videoUrl: 'https://archive.org/download/mclintok_widescreen/McLintock_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/mclintok_widescreen',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 127-minute widescreen transfer.',
    attribution: 'McLintock! (1963), directed by Andrew V. McLaglen. Internet Archive MP4 copy.',
    runtimeSeconds: 7607,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/mclintok_widescreen/McLintock_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/mclintok_widescreen/McLintock.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Mud Pit', start: 3800, end: 3830 }, { label: 'Finale', start: 7500, end: 7530 }]
  },
  {
    id: 'gullivers-travels-1939',
    tmdbId: 42518,
    posterPath: '/fiwAJIAnSqWbU3JphqN8Y80mFM6.jpg',
    backdropPath: '/tbj9THxni2UQVJWV7ykUup3T1b5.jpg',
    title: "Gulliver's Travels",
    year: 1939,
    language: 'en',
    genres: ['Animation', 'Family', 'Fantasy'],
    description: 'Fleischer Studios’ 1939 full-length Technicolor animated adaptation of Jonathan Swift’s tale of Lilliput.',
    itemUrl: 'https://archive.org/details/gullivers_travels1939',
    videoUrl: 'https://archive.org/download/gullivers_travels1939/gullivers_travels1939.mp4',
    fallbackUrls: ['https://archive.org/download/gullivers_travels1939/gullivers_travels1939_512kb.mp4'],
    embedUrl: 'https://archive.org/embed/gullivers_travels1939',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 73-minute runtime.',
    attribution: "Gulliver's Travels (1939), Fleischer Studios. Internet Archive verified MP4 copy.",
    runtimeSeconds: 4360,
    completeness: 'complete',
    contentType: 'feature',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['480p MP4 (FastStart)', '240p MP4 Mirror'],
    qualitySources: [
      { label: '480p MP4', url: 'https://archive.org/download/gullivers_travels1939/gullivers_travels1939.mp4' },
      { label: '240p MP4', url: 'https://archive.org/download/gullivers_travels1939/gullivers_travels1939_512kb.mp4' }
    ],
    subtitles: [
      { label: 'English (Auto-captions)', lang: 'en', url: 'https://archive.org/download/gullivers_travels1939/gullivers_travels1939.asr.srt' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Lilliput', start: 2150, end: 2180 }, { label: 'Finale', start: 4280, end: 4310 }]
  },
  {
    id: 'superman-1941',
    tmdbId: 95414,
    posterPath: '/4DK6wWZTp6v32NUXszkHOPGxm16.jpg',
    backdropPath: '/2XoKGbgecCzEhrjTegjeZGqtCbJ.jpg',
    title: 'Superman',
    year: 1941,
    language: 'en',
    genres: ['Animation', 'Action', 'Sci-Fi'],
    description: 'Fleischer Studios’ Academy Award-nominated 1941 animated theatrical short “The Mad Scientist”.',
    itemUrl: 'https://archive.org/details/superman_1941',
    videoUrl: 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/superman_1941',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'Public Domain · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/publicdomain/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Documented as public domain on Internet Archive with a complete 10-minute animated short.',
    attribution: 'Superman (The Mad Scientist, 1941), Fleischer Studios. Internet Archive MP4 copy.',
    runtimeSeconds: 621,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Electrothanasia Ray', start: 300, end: 330 }, { label: 'Finale', start: 580, end: 610 }]
  },
  {
    id: 'cops-1922',
    tmdbId: 38742,
    posterPath: '/uN8b6oQlmsb81G7GepgjPyRDLaO.jpg',
    backdropPath: '/o2ScTXLngd5b0IqVMXSrC97yIjt.jpg',
    title: 'Cops',
    year: 1922,
    language: 'en',
    genres: ['Comedy', 'Action'],
    description: 'Buster Keaton’s frantic 1922 silent comedy short where a series of misunderstandings puts an entire police force on his tail.',
    itemUrl: 'https://archive.org/details/CopsbusterKeaton',
    videoUrl: 'https://archive.org/download/CopsbusterKeaton/cops_512kb.mp4',
    fallbackUrls: [],
    embedUrl: 'https://archive.org/embed/CopsbusterKeaton',
    playerType: 'mp4',
    provider: 'Internet Archive',
    rightsLabel: 'CC BY 3.0 · Internet Archive item',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'The linked Internet Archive item carries Creative Commons Attribution 3.0 for this 18-minute silent classic.',
    attribution: 'Cops (1922), starring Buster Keaton. Internet Archive MP4 copy.',
    runtimeSeconds: 1085,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'start',
    availableQualities: ['512kb MP4 (FastStart)'],
    qualitySources: [
      { label: '512kb MP4', url: 'https://archive.org/download/CopsbusterKeaton/cops_512kb.mp4' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Parade Chase', start: 540, end: 570 }, { label: 'Finale', start: 1020, end: 1050 }]
  },
  {
    id: 'spring-2019',
    tmdbId: 593048,
    posterPath: '/g5dSJtpoXYCSVx70srSAc3wqNFc.jpg',
    backdropPath: '/lL04DVOu1b64Xoj1EuWHZdtcfaZ.jpg',
    title: 'Spring',
    year: 2019,
    language: 'en',
    genres: ['Animation', 'Fantasy', 'Adventure'],
    description: 'Blender Animation Studio’s poetic animated short about a shepherd girl and her dog facing ancient spirits to bring spring.',
    itemUrl: 'https://commons.wikimedia.org/wiki/File%3ASpring_-_Blender_Open_Movie.webm',
    videoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Spring_-_Blender_Open_Movie.webm',
    fallbackUrls: [],
    playerType: 'mp4',
    provider: 'Blender Foundation / Wikimedia Commons',
    rightsLabel: 'CC BY 4.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/4.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by Blender Foundation (Andy Goralczyk) under Creative Commons Attribution 4.0 on Wikimedia Commons.',
    attribution: 'Spring (2019), Andy Goralczyk / Blender Foundation (CC BY 4.0) via Wikimedia Commons.',
    runtimeSeconds: 464,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'vp9+opus',
    availableQualities: ['HD WebM (VP9/Opus)'],
    qualitySources: [
      { label: 'HD WebM (VP9/Opus)', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Spring_-_Blender_Open_Movie.webm' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Awakening', start: 220, end: 250 }, { label: 'Finale', start: 420, end: 450 }]
  },
  {
    id: 'hero-2018',
    tmdbId: 615324,
    posterPath: '/udWCrPAYCzZh6rp48dGr90ohJ2v.jpg',
    backdropPath: '/7poXZZ6JZA0AN9nhXvt8JbzlX7T.jpg',
    title: 'HERO',
    year: 2018,
    language: 'en',
    genres: ['Animation'],
    description: 'Blender Cloud Grease Pencil open movie following a treasure hunter facing a crucial moral test inside an ancient ruin.',
    itemUrl: 'https://commons.wikimedia.org/wiki/File%3AHERO_-_Blender_Open_Movie-full_movie.webm',
    videoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/HERO_-_Blender_Open_Movie-full_movie.webm',
    fallbackUrls: [],
    playerType: 'mp4',
    provider: 'Blender Foundation / Wikimedia Commons',
    rightsLabel: 'CC BY 4.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/4.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by Blender Foundation under Creative Commons Attribution 4.0 on Wikimedia Commons.',
    attribution: 'HERO (2018), Daniel Martinez Lara / Blender Foundation (CC BY 4.0) via Wikimedia Commons.',
    runtimeSeconds: 240,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'vp9+opus',
    availableQualities: ['HD WebM (VP9/Opus)'],
    qualitySources: [
      { label: 'HD WebM (VP9/Opus)', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/HERO_-_Blender_Open_Movie-full_movie.webm' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Chamber', start: 100, end: 130 }, { label: 'Finale', start: 200, end: 230 }]
  },
  {
    id: 'glass-half-2015',
    tmdbId: 420577,
    posterPath: '/hrAEYBMb6vitzXMvBC7RKj3ZyWt.jpg',
    backdropPath: '/AlqiewYiIpnoR4yqeo17y1SBf6S.jpg',
    title: 'Glass Half',
    year: 2015,
    language: 'en',
    genres: ['Animation', 'Comedy'],
    description: 'Blender Institute animated comedy short in stylized toon shading where two gallery critics clash over modern art.',
    itemUrl: 'https://commons.wikimedia.org/wiki/File%3AGlass_Half_-_3D_animation_with_OpenGL_cartoon_rendering.webm',
    videoUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Glass_Half_-_3D_animation_with_OpenGL_cartoon_rendering.webm',
    fallbackUrls: [],
    playerType: 'mp4',
    provider: 'Blender Foundation / Wikimedia Commons',
    rightsLabel: 'CC BY 3.0 · Blender Foundation',
    rightsUrl: 'https://creativecommons.org/licenses/by/3.0/',
    licenseCompatibility: 'verified-open',
    rightsNote: 'Released by Blender Foundation under Creative Commons Attribution 3.0 on Wikimedia Commons.',
    attribution: 'Glass Half (2015), Beorn Leonard / Blender Foundation (CC BY 3.0) via Wikimedia Commons.',
    runtimeSeconds: 240,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: true,
    addedAt: '2026-11-27T00:00:00Z',
    streamCodec: 'vp8+vorbis',
    availableQualities: ['HD WebM (VP8/Vorbis)'],
    qualitySources: [
      { label: 'HD WebM (VP8/Vorbis)', url: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Glass_Half_-_3D_animation_with_OpenGL_cartoon_rendering.webm' }
    ],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Gallery', start: 100, end: 130 }, { label: 'Finale', start: 200, end: 230 }]
  },
  // --- Historical Library of Congress Archival Records (Preserved Unverified/Incomplete) ---
  {
    id: 'great-train-robbery',
    title: 'The Great Train Robbery',
    year: 1903,
    language: 'en',
    genres: ['Western', 'Action'],
    description: 'An early silent film held as a historical motion-picture copy by the Library of Congress.',
    itemUrl: 'https://www.loc.gov/item/00694220/',
    videoUrl: 'https://archive.org/download/TheGreatTrainRobbery1903/TheGreatTrainRobbery1903.mp4',
    fallbackUrls: ['https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00000765/00000765.mp4'],
    playerType: 'mp4',
    provider: 'Library of Congress / Internet Archive Mirror',
    rightsLabel: 'Rights status and copy completeness require verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    licenseCompatibility: 'requires-review',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection; this catalog record describes its available copy as incomplete.',
    attribution: 'The Great Train Robbery (1903), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 714,
    completeness: 'incomplete',
    contentType: 'short',
    sourceVerified: false,
    addedAt: '2025-01-15T00:00:00Z',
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
    language: 'en',
    genres: ['Romance', 'History'],
    description: 'An early silent motion-picture film held by the Library of Congress.',
    itemUrl: 'https://www.loc.gov/item/00694131/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00047798/00047798.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    licenseCompatibility: 'requires-review',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'May Irwin Kiss (1896), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 30,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    addedAt: '2025-01-15T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Excerpt 1', start: 0, end: 8 }, { label: 'Excerpt 2', start: 8, end: 18 }, { label: 'Excerpt 3', start: 18, end: 29 }]
  },
  {
    id: 'mckinley-oath',
    title: 'President McKinley Taking the Oath',
    year: 1901,
    language: 'en',
    genres: ['Documentary', 'History'],
    description: 'An early silent motion-picture record held by the Library of Congress.',
    itemUrl: 'https://www.loc.gov/item/00694336/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/01906619/01906619.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    licenseCompatibility: 'requires-review',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'President McKinley Taking the Oath (1901), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 44,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    addedAt: '2025-01-15T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Opening', start: 0, end: 12 }, { label: 'The ceremony', start: 12, end: 28 }, { label: 'Closing', start: 28, end: 43 }]
  },
  {
    id: 'san-francisco-earthquake',
    title: 'San Francisco Earthquake and Fire',
    year: 1906,
    language: 'en',
    genres: ['Documentary', 'History'],
    description: 'An early documentary motion-picture record of earthquake and fire damage.',
    itemUrl: 'https://www.loc.gov/item/00694425/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/ntscrm/00007947/00007947.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    licenseCompatibility: 'requires-review',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'San Francisco Earthquake and Fire (1906), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 720,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    addedAt: '2025-01-15T00:00:00Z',
    streamCodec: 'avc1+mp4a',
    moovPosition: 'end',
    availableQualities: ['LOC Archival MP4'],
    excerpts: [{ label: 'Opening', start: 0, end: 30 }, { label: 'Ruins', start: 300, end: 330 }, { label: 'The city', start: 660, end: 690 }]
  },
  {
    id: 'westinghouse-panorama',
    title: 'Panorama of Machine Co. Aisle',
    year: 1904,
    language: 'en',
    genres: ['Documentary', 'History'],
    description: 'An early silent motion-picture panorama of a factory aisle.',
    itemUrl: 'https://www.loc.gov/item/96522104/',
    videoUrl: 'https://tile.loc.gov/storage-services/service/mbrs/westhpp/2122/2122.mp4',
    playerType: 'mp4',
    provider: 'Library of Congress',
    rightsLabel: 'Rights status requires item-specific verification',
    rightsUrl: 'https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry/',
    licenseCompatibility: 'requires-review',
    rightsNote: 'Listed by the Library of Congress in its Public Domain Films from the National Film Registry collection.',
    attribution: 'Panorama of Machine Co. Aisle, Westinghouse Co. Works (1904), Library of Congress, Motion Picture, Broadcasting and Recorded Sound Division.',
    runtimeSeconds: 206,
    completeness: 'complete',
    contentType: 'short',
    sourceVerified: false,
    addedAt: '2025-01-15T00:00:00Z',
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

export function isEntryRuntimeHealthy(
  entry: FreeFilm,
  runtimeChecks?: Record<string, SourceRuntimeStatus>
): boolean {
  if (!runtimeChecks) return true;
  const check = runtimeChecks[entry.id];
  if (!check) return true;
  if (check.urlCheckOk === false || check.browserPlaybackOk === false) return false;
  return true;
}

export function findFreeFilmMatch(
  film: Film | null | undefined,
  allFilms: FreeFilm[] = baseFreeFilms,
  runtimeChecks?: Record<string, SourceRuntimeStatus>
): FreeFilm | undefined {
  if (!film || (film.media_type && film.media_type !== 'movie')) return undefined;
  const verified = allFilms.filter(
    entry =>
      isEntryRuntimeHealthy(entry, runtimeChecks) &&
      (isVerifiedFullFeature(entry) ||
        (entry.isCustom &&
          validateFreeFilmCatalogEntry(entry) &&
          entry.sourceVerified &&
          entry.completeness === 'complete' &&
          entry.contentType === 'feature'))
  );
  const byId = verified.find(entry => entry.tmdbId && entry.tmdbId === film.id);
  if (byId) return byId;

  const filmYear = (film.release_date || '').slice(0, 4);
  if (!/^\d{4}$/.test(filmYear)) return undefined;

  return verified.find(entry =>
    normalizeTitle(entry.title) === normalizeTitle(title(film)) &&
    filmYear === String(entry.year)
  );
}

export function findFreeShortMatch(
  film: Film | null | undefined,
  allFilms: FreeFilm[] = baseFreeFilms,
  runtimeChecks?: Record<string, SourceRuntimeStatus>
): FreeFilm | undefined {
  if (!film || (film.media_type && film.media_type !== 'movie')) return undefined;
  const shorts = allFilms.filter(entry => {
    if (!isEntryRuntimeHealthy(entry, runtimeChecks)) return false;
    const isDirectlyPlayable = entry.playerType === 'embed'
      ? isHttpUrl(entry.embedUrl || entry.videoUrl)
      : isHttpUrl(entry.videoUrl);
    return (
      validateFreeFilmCatalogEntry(entry) &&
      entry.sourceVerified &&
      entry.completeness === 'complete' &&
      entry.contentType === 'short' &&
      isDirectlyPlayable
    );
  });
  const byId = shorts.find(entry => entry.tmdbId && entry.tmdbId === film.id);
  if (byId) return byId;
  const filmYear = (film.release_date || '').slice(0, 4);
  if (!/^\d{4}$/.test(filmYear)) return undefined;
  return shorts.find(entry =>
    normalizeTitle(entry.title) === normalizeTitle(title(film)) &&
    filmYear === String(entry.year)
  );
}

export function mergeCatalogSources(
  customSources: FreeFilm[],
  builtInSources: FreeFilm[],
  disabledSourceIds: string[] = []
): FreeFilm[] {
  const disabled = new Set(disabledSourceIds);
  const baseList: FreeFilm[] = builtInSources
    .filter(f => !disabled.has(f.id))
    .map(f => ({
      ...f,
      qualitySources: f.qualitySources ? [...f.qualitySources] : undefined,
      fallbackUrls: f.fallbackUrls ? [...f.fallbackUrls] : undefined,
      subtitles: f.subtitles ? [...f.subtitles] : undefined
    }));

  const extras: FreeFilm[] = [];
  for (const custom of customSources) {
    if (!validateFreeFilmCatalogEntry(custom)) {
      // Allow unverified/incomplete custom records to classify honestly under Category D
      if (!custom.id || !custom.title) continue;
    }
    const customNorm = normalizeTitle(custom.title);
    const targetIdx = baseList.findIndex(
      b =>
        b.id === custom.linkedSourceId ||
        b.id === custom.id ||
        (custom.tmdbId && b.tmdbId && custom.tmdbId === b.tmdbId) ||
        (customNorm && normalizeTitle(b.title) === customNorm && b.year === custom.year)
    );
    if (targetIdx >= 0) {
      const existing = baseList[targetIdx];
      const isDirectOverride = custom.id === existing.id;
      const mergedQualities = [
        ...(custom.qualitySources || []),
        ...(existing.qualitySources || [])
      ].filter((q, idx, arr) => isHttpUrl(q.url) && arr.findIndex(x => x.url === q.url) === idx);
      const mergedFallbacks = [
        ...(custom.videoUrl && custom.videoUrl !== existing.videoUrl ? [custom.videoUrl] : []),
        ...(custom.fallbackUrls || []),
        ...(existing.fallbackUrls || [])
      ].filter((u, idx, arr) => isHttpUrl(u) && arr.indexOf(u) === idx);
      const mergedSubs = [
        ...(custom.subtitles || []),
        ...(existing.subtitles || [])
      ].filter((s, idx, arr) => isHttpUrl(s.url) && arr.findIndex(x => x.url === s.url) === idx);

      baseList[targetIdx] = {
        ...existing,
        ...(isDirectOverride ? custom : {}),
        videoUrl: isDirectOverride ? (custom.videoUrl || existing.videoUrl) : (existing.videoUrl || custom.videoUrl),
        embedUrl: isDirectOverride ? (custom.embedUrl || existing.embedUrl) : (existing.embedUrl || custom.embedUrl),
        qualitySources: mergedQualities,
        fallbackUrls: mergedFallbacks,
        subtitles: mergedSubs,
        availableQualities: Array.from(new Set([...(custom.availableQualities || []), ...(existing.availableQualities || [])])),
        sourceVerified: isDirectOverride
          ? Boolean(custom.sourceVerified)
          : Boolean(existing.sourceVerified || (custom.sourceVerified && custom.completeness === 'complete')),
        completeness: isDirectOverride ? custom.completeness : (existing.completeness === 'complete' || custom.completeness === 'complete' ? 'complete' : 'incomplete'),
        hostedAssetId: custom.hostedAssetId || existing.hostedAssetId,
        hostedProvider: custom.hostedProvider || existing.hostedProvider,
        hostedVideoGuid: custom.hostedVideoGuid || existing.hostedVideoGuid,
        hostedStatus: custom.hostedStatus || existing.hostedStatus,
        addedAt: custom.addedAt || existing.addedAt
      };
    } else if (
      !extras.some(
        e =>
          e.id === custom.id ||
          (custom.tmdbId && e.tmdbId && custom.tmdbId === e.tmdbId) ||
          (customNorm && normalizeTitle(e.title) === customNorm && e.year === custom.year)
      )
    ) {
      extras.push(custom);
    }
  }
  return [...extras, ...baseList];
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
    runtimeChecks?: Record<string, SourceRuntimeStatus>;
  }
): PlaybackClassification {
  // External providers are informational metadata only — never external watch redirects
  const infoOnlyProviders = (options?.externalProviders || []).map(p => ({
    ...p,
    watch_url: undefined
  }));

  const fullMatch = findFreeFilmMatch(film, allFilms, options?.runtimeChecks);
  if (fullMatch) {
    const resolved = resolveFreeFilmSources(fullMatch);
    const primaryKind = resolved[0]?.kind || 'mp4';
    const isEmbedOnly = primaryKind === 'embed';
    return {
      status: 'verified-playable',
      sourceCategory: isEmbedOnly ? 'embed' : 'direct',
      playbackTier: isEmbedOnly ? 'Authorized embeddable player' : 'Verified direct playable video',
      label: isEmbedOnly ? 'Authorized embeddable player' : 'Verified direct playable video',
      shortLabel: isEmbedOnly ? 'Authorized Embed' : primaryKind === 'hls' ? 'HLS Stream' : 'Watch Now',
      actionLabel: 'Watch Now',
      playableInPlayer: resolved.length > 0,
      reason: isEmbedOnly
        ? `Authorized embedded player via ${fullMatch.provider} (plays inside Aurora).`
        : `Verified full-length ${primaryKind.toUpperCase()} stream via ${fullMatch.provider} (plays inside Aurora).`,
      verifiedEntry: fullMatch,
      resolvedSources: resolved,
      externalProviders: infoOnlyProviders
    };
  }

  const shortMatch = findFreeShortMatch(film, allFilms, options?.runtimeChecks);
  if (shortMatch) {
    const resolved = resolveFreeFilmSources(shortMatch);
    const primaryKind = resolved[0]?.kind || 'mp4';
    const isEmbedOnly = primaryKind === 'embed';
    return {
      status: 'verified-playable',
      sourceCategory: isEmbedOnly ? 'embed' : 'direct',
      playbackTier: isEmbedOnly ? 'Authorized embeddable player' : 'Verified direct playable video',
      label: isEmbedOnly ? 'Authorized embeddable player' : 'Verified direct playable video',
      shortLabel: isEmbedOnly ? 'Authorized Embed' : 'Open Short',
      actionLabel: 'Watch Now',
      playableInPlayer: resolved.length > 0,
      reason: `Verified open-license ${primaryKind.toUpperCase()} stream via ${shortMatch.provider} (plays inside Aurora).`,
      verifiedEntry: shortMatch,
      resolvedSources: resolved,
      externalProviders: infoOnlyProviders
    };
  }

  const unverifiedLocal = findLocalArchiveRecord(film, allFilms);
  if (unverifiedLocal) {
    return {
      status: 'unavailable',
      sourceCategory: 'unavailable',
      playbackTier: 'Unavailable or incomplete source',
      label: 'Unavailable or incomplete source',
      shortLabel: 'Unavailable',
      actionLabel: 'Currently Unavailable on Aurora',
      playableInPlayer: false,
      reason: unverifiedLocal.completeness === 'incomplete'
        ? 'Listed source copy is marked incomplete and cannot be streamed in full on Aurora yet.'
        : 'Listed source rights or stream verification are incomplete. Administrators can update or verify this source.',
      resolvedSources: [],
      externalProviders: infoOnlyProviders
    };
  }

  return {
    status: 'metadata-only',
    sourceCategory: 'unavailable',
    playbackTier: 'No playable source currently available',
    label: 'No playable source currently available',
    shortLabel: 'Unavailable',
    actionLabel: 'Currently Unavailable on Aurora',
    playableInPlayer: false,
    reason: options?.hasExternalProviders
      ? 'No in-site playable stream or authorized embed is currently licensed for Aurora. Regional provider metadata is listed for reference only.'
      : 'No playable stream or authorized embed is currently available on Aurora. Administrators can attach a verified stream or upload an authorized video via Bunny Stream.',
    resolvedSources: [],
    externalProviders: infoOnlyProviders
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
  let pathOnly = url.toLowerCase();
  try {
    pathOnly = new URL(url).pathname.toLowerCase();
  } catch {
    pathOnly = url.split('?')[0].toLowerCase();
  }
  if (pathOnly.endsWith('.m3u8') || pathOnly.includes('.m3u8')) return 'HLS';
  if (pathOnly.endsWith('.webm') || pathOnly.includes('.webm')) return 'WEBM';
  if (pathOnly.endsWith('.mp4') || pathOnly.endsWith('.m4v') || pathOnly.endsWith('.mov')) return 'MP4';
  if (fallbackType === 'embed') return 'EMBED';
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

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  de: 'German',
  fr: 'French',
  ru: 'Russian / Silent',
  ja: 'Japanese',
  es: 'Spanish',
  it: 'Italian',
  ar: 'Arabic',
  silent: 'Silent'
};

export function formatLanguageLabel(code: string | undefined): string {
  const key = (code || 'en').trim().toLowerCase();
  return LANGUAGE_LABELS[key] || key.toUpperCase();
}

export function getFreeFilmGenres(films: FreeFilm[]): string[] {
  const set = new Set<string>();
  for (const f of films) {
    for (const g of f.genres || []) {
      if (g && g.trim()) set.add(g.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getFreeFilmLanguages(films: FreeFilm[]): { code: string; label: string }[] {
  const codes = new Set<string>();
  for (const f of films) {
    codes.add((f.language || 'en').trim().toLowerCase());
  }
  return Array.from(codes)
    .sort((a, b) => formatLanguageLabel(a).localeCompare(formatLanguageLabel(b)))
    .map(code => ({ code, label: formatLanguageLabel(code) }));
}

export function getFreeFilmDecades(films: FreeFilm[]): string[] {
  const decades = new Set<string>();
  for (const f of films) {
    if (Number.isInteger(f.year) && f.year > 1880) {
      decades.add(`${Math.floor(f.year / 10) * 10}s`);
    }
  }
  return Array.from(decades).sort((a, b) => Number(b.slice(0, 4)) - Number(a.slice(0, 4)));
}


