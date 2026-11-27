export type LicenseCompatibilityResult = {
  compatible: boolean;
  status: 'verified-open' | 'incompatible' | 'unclear';
  normalizedLabel: string;
  licenseUrl: string;
  attributionRequired: boolean;
  reason: string;
};

export type DiscoveredMediaStream = {
  kind: 'mp4' | 'webm' | 'hls' | 'embed';
  url: string;
  label: string;
  probeOk: boolean;
  probeStatus?: number;
  contentType?: string;
  rangeSupported?: boolean;
  corsSupported?: boolean;
  codecs?: string[];
  moovPosition?: 'start' | 'end' | 'unknown';
  error?: string;
};

export type DiscoveredCandidate = {
  candidateId: string;
  sourceRepository: 'Internet Archive' | 'Wikimedia Commons';
  identifier: string;
  title: string;
  year: number;
  language: string;
  genres: string[];
  description: string;
  itemUrl: string;
  posterUrl?: string;
  runtimeSeconds: number;
  contentType: 'feature' | 'short';
  license: LicenseCompatibilityResult;
  attribution: string;
  playerType: 'mp4' | 'hls' | 'embed';
  primaryUrl: string;
  fallbackUrls: string[];
  qualitySources: { label: string; url: string }[];
  embedUrl?: string;
  subtitles: { label: string; lang: string; url: string }[];
  streams: DiscoveredMediaStream[];
  primaryProbeOk: boolean;
  primaryProbeError?: string;
};

export type RejectedCandidate = {
  sourceRepository: 'Internet Archive' | 'Wikimedia Commons';
  identifier: string;
  title: string;
  year?: number;
  itemUrl: string;
  reason: string;
};

export type DiscoveryResponse = {
  query: string;
  year?: number;
  verifiedCandidates: DiscoveredCandidate[];
  rejectedCandidates: RejectedCandidate[];
  searchedRepositories: string[];
};

const DISCOVERY_UA = 'AuroraCinema/1.0 (Legal Open-Media Discovery)';

export function normalizeDiscoveryTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokenOverlapScore(queryTitle: string, candidateTitle: string): number {
  const qTokens = normalizeDiscoveryTitle(queryTitle).split(' ').filter(Boolean);
  const cTokens = normalizeDiscoveryTitle(candidateTitle).split(' ').filter(Boolean);
  if (qTokens.length === 0 || cTokens.length === 0) return 0;
  const cSet = new Set(cTokens);
  const matches = qTokens.filter(t => cSet.has(t)).length;
  return matches / qTokens.length;
}

function isNonFeatureClipTitle(rawTitle: string): boolean {
  return /\b(trailer|teaser|preview|promo|review|soundtrack|behind the scenes|reaction|interview|making of|opening credits|clip)\b/i.test(
    rawTitle
  );
}

export function inspectLicenseCompatibility(
  rawLabel: unknown,
  rawUrl: unknown,
  rawRights: unknown
): LicenseCompatibilityResult {
  const labelText = typeof rawLabel === 'string' ? rawLabel.trim() : '';
  const urlText = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  const rightsText = typeof rawRights === 'string' ? rawRights.trim() : '';
  const combined = `${labelText} ${urlText} ${rightsText}`.toLowerCase();

  if (!combined.trim()) {
    return {
      compatible: false,
      status: 'unclear',
      normalizedLabel: 'Unspecified Rights',
      licenseUrl: '',
      attributionRequired: true,
      reason: 'Missing license URL and rights statement.'
    };
  }

  // Reject restrictive / non-compatible licenses and copyrighted declarations
  if (
    combined.includes('/by-nc') ||
    combined.includes('cc-by-nc') ||
    combined.includes('noncommercial') ||
    combined.includes('non-commercial')
  ) {
    return {
      compatible: false,
      status: 'incompatible',
      normalizedLabel: labelText || 'Creative Commons NonCommercial',
      licenseUrl: urlText,
      attributionRequired: true,
      reason: 'Non-Commercial (NC) license restricts platform streaming.'
    };
  }

  if (combined.includes('/by-nd') || combined.includes('cc-by-nd') || combined.includes('noderivs')) {
    return {
      compatible: false,
      status: 'incompatible',
      normalizedLabel: labelText || 'Creative Commons NoDerivatives',
      licenseUrl: urlText,
      attributionRequired: true,
      reason: 'No-Derivatives (ND) license prohibits transcoding/adaptation.'
    };
  }

  if (
    combined.includes('all rights reserved') ||
    combined.includes('in copyright') ||
    combined.includes('fair use') ||
    combined.includes('not public domain') ||
    combined.includes('copyrighted')
  ) {
    return {
      compatible: false,
      status: 'incompatible',
      normalizedLabel: labelText || 'Restricted Copyright',
      licenseUrl: urlText,
      attributionRequired: true,
      reason: 'Source indicates active copyright or restricted rights.'
    };
  }

  // Accept verified open licenses
  if (
    combined.includes('creativecommons.org/publicdomain/mark') ||
    combined.includes('public domain mark') ||
    combined.includes('pdm 1.0')
  ) {
    return {
      compatible: true,
      status: 'verified-open',
      normalizedLabel: 'Public Domain Mark 1.0',
      licenseUrl: urlText || 'https://creativecommons.org/publicdomain/mark/1.0/',
      attributionRequired: false,
      reason: 'Public Domain Mark 1.0 permits streaming without restriction.'
    };
  }

  if (
    combined.includes('creativecommons.org/publicdomain/zero') ||
    combined.includes('cc0')
  ) {
    return {
      compatible: true,
      status: 'verified-open',
      normalizedLabel: 'CC0 1.0 Public Domain Dedication',
      licenseUrl: urlText || 'https://creativecommons.org/publicdomain/zero/1.0/',
      attributionRequired: false,
      reason: 'CC0 1.0 Public Domain dedication permits streaming.'
    };
  }

  if (
    combined.includes('creativecommons.org/licenses/publicdomain') ||
    (/\bpublic domain\b/.test(combined) && !combined.includes('disputed') && !combined.includes('unknown')) ||
    combined.includes('no known copyright restrictions') ||
    combined.includes('pd-us') ||
    combined.includes('pd-old')
  ) {
    return {
      compatible: true,
      status: 'verified-open',
      normalizedLabel: 'Public Domain',
      licenseUrl: urlText || 'https://creativecommons.org/publicdomain/mark/1.0/',
      attributionRequired: false,
      reason: 'Documented public-domain status permits streaming.'
    };
  }

  if (
    combined.includes('creativecommons.org/licenses/by-sa') ||
    /\bcc[\s-]by[\s-]sa\b/.test(combined)
  ) {
    return {
      compatible: true,
      status: 'verified-open',
      normalizedLabel: labelText || 'CC BY-SA (Attribution-ShareAlike)',
      licenseUrl: urlText || 'https://creativecommons.org/licenses/by-sa/4.0/',
      attributionRequired: true,
      reason: 'CC BY-SA permits streaming with attribution.'
    };
  }

  if (
    combined.includes('creativecommons.org/licenses/by/') ||
    /\bcc[\s-]by\b/.test(combined)
  ) {
    return {
      compatible: true,
      status: 'verified-open',
      normalizedLabel: labelText || 'CC BY (Attribution)',
      licenseUrl: urlText || 'https://creativecommons.org/licenses/by/4.0/',
      attributionRequired: true,
      reason: 'CC BY permits streaming with creator attribution.'
    };
  }

  return {
    compatible: false,
    status: 'unclear',
    normalizedLabel: labelText || 'Unverified Rights',
    licenseUrl: urlText,
    attributionRequired: true,
    reason: 'Rights metadata does not clearly establish Public Domain, CC0, CC BY, or CC BY-SA status.'
  };
}

function parseRuntimeSeconds(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return Math.round(raw);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d+(\.\d+)?$/.test(trimmed)) return Math.round(Number(trimmed));
    const parts = trimmed.split(':').map(p => Number(p));
    if (parts.every(n => Number.isFinite(n))) {
      if (parts.length === 3) return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]);
      if (parts.length === 2) return Math.round(parts[0] * 60 + parts[1]);
    }
  }
  return 0;
}

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeLanguageCode(raw: unknown): string {
  if (Array.isArray(raw)) return normalizeLanguageCode(raw[0]);
  if (typeof raw !== 'string') return 'en';
  const v = raw.trim().toLowerCase();
  if (!v) return 'en';
  if (v === 'eng' || v === 'english' || v.startsWith('en')) return 'en';
  if (v === 'deu' || v === 'ger' || v === 'german' || v.startsWith('de')) return 'de';
  if (v === 'fra' || v === 'fre' || v === 'french' || v.startsWith('fr')) return 'fr';
  if (v === 'rus' || v === 'russian' || v.startsWith('ru')) return 'ru';
  if (v === 'jpn' || v === 'japanese' || v.startsWith('ja')) return 'ja';
  if (v === 'spa' || v === 'spanish' || v.startsWith('es')) return 'es';
  if (v === 'ita' || v === 'italian' || v.startsWith('it')) return 'it';
  if (v === 'ara' || v === 'arabic' || v.startsWith('ar')) return 'ar';
  if (v.includes('silent')) return 'silent';
  return v.slice(0, 8);
}

export type StreamProbeResult = {
  httpStatus: number;
  body: {
    ok: boolean;
    format?: 'hls' | 'webm' | 'mp4' | 'embed' | 'unknown';
    status?: number;
    contentType?: string;
    rangeSupported?: boolean;
    corsSupported?: boolean;
    codecs?: string[];
    moovPosition?: 'start' | 'end' | 'unknown';
    embeddable?: boolean;
    error?: string;
  };
};

export async function discoverAuthorizedMovieSources(
  params: {
    query: string;
    year?: number;
    limit?: number;
  },
  helpers: {
    isAllowedMediaHost: (url: string) => boolean;
    isDirectoryDomain: (url: string) => boolean;
    verifyMediaStream: (url: string, skipCache?: boolean) => Promise<StreamProbeResult>;
    verifyEmbedTarget: (url: string) => Promise<StreamProbeResult>;
  }
): Promise<DiscoveryResponse> {
  const cleanQuery = params.query.trim();
  const targetYear = params.year && Number.isInteger(params.year) ? params.year : undefined;
  const maxCandidates = Math.min(Math.max(params.limit || 8, 1), 15);

  const verifiedCandidates: DiscoveredCandidate[] = [];
  const rejectedCandidates: RejectedCandidate[] = [];
  const seenKeys = new Set<string>();

  const sanitizedSolrTerm = cleanQuery.replace(/["'()[\]{}:!\\]/g, ' ').replace(/\s+/g, ' ').trim();

  // 1. Internet Archive discovery
  if (sanitizedSolrTerm) {
    try {
      const iaQuery = `title:(${sanitizedSolrTerm}) AND mediatype:movies`;
      const iaSearchUrl =
        `https://archive.org/advancedsearch.php?q=${encodeURIComponent(iaQuery)}` +
        `&fl[]=identifier,title,year,licenseurl,collection,downloads&sort[]=downloads+desc&rows=12&output=json`;
      const searchRes = await fetch(iaSearchUrl, {
        headers: { 'User-Agent': DISCOVERY_UA },
        signal: AbortSignal.timeout(9000)
      });

      if (searchRes.ok) {
        const searchJson = (await searchRes.json()) as { response?: { docs?: any[] } };
        const docs = Array.isArray(searchJson?.response?.docs) ? searchJson.response.docs : [];

        for (const doc of docs.slice(0, 8)) {
          if (verifiedCandidates.length >= maxCandidates) break;
          const identifier = String(doc?.identifier || '').trim();
          const rawTitle = String(doc?.title || identifier).trim();
          if (!identifier) continue;
          const itemUrl = `https://archive.org/details/${encodeURIComponent(identifier)}`;

          if (isNonFeatureClipTitle(rawTitle) && !isNonFeatureClipTitle(cleanQuery)) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: rawTitle,
              year: doc.year ? Number(doc.year) : undefined,
              itemUrl,
              reason: 'Rejected as trailer, teaser, promo, or clip.'
            });
            continue;
          }

          if (tokenOverlapScore(cleanQuery, rawTitle) < 0.5) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: rawTitle,
              year: doc.year ? Number(doc.year) : undefined,
              itemUrl,
              reason: 'Title does not match requested movie identity.'
            });
            continue;
          }

          const docYear = Number(String(doc.year || '').slice(0, 4));
          if (targetYear && Number.isInteger(docYear) && docYear > 1880 && Math.abs(docYear - targetYear) > 2) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: rawTitle,
              year: docYear,
              itemUrl,
              reason: `Release year mismatch (${docYear} vs requested ${targetYear}).`
            });
            continue;
          }

          const metaRes = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`, {
            headers: { 'User-Agent': DISCOVERY_UA },
            signal: AbortSignal.timeout(9000)
          });
          if (!metaRes.ok) continue;

          const metaData = (await metaRes.json()) as { metadata?: any; files?: any[] };
          const meta = metaData?.metadata || {};
          const resolvedTitle = String(Array.isArray(meta.title) ? meta.title[0] : meta.title || rawTitle).trim();
          const yearRaw = Number(String(Array.isArray(meta.year) ? meta.year[0] : meta.year || docYear || targetYear || 0).slice(0, 4));
          const resolvedYear = Number.isInteger(yearRaw) && yearRaw >= 1888 ? yearRaw : targetYear || 1950;

          if (targetYear && Math.abs(resolvedYear - targetYear) > 2) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: resolvedTitle,
              year: resolvedYear,
              itemUrl,
              reason: `Metadata year mismatch (${resolvedYear} vs ${targetYear}).`
            });
            continue;
          }

          const license = inspectLicenseCompatibility(
            meta.licenseurl ? 'Internet Archive License' : '',
            meta.licenseurl,
            meta.rights
          );
          if (!license.compatible) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: resolvedTitle,
              year: resolvedYear,
              itemUrl,
              reason: license.reason
            });
            continue;
          }

          const files = Array.isArray(metaData?.files) ? metaData.files : [];
          const videoFiles = files
            .filter(f => {
              const name = String(f?.name || '').toLowerCase();
              const isVideoExt = name.endsWith('.mp4') || name.endsWith('.webm') || name.endsWith('.m3u8');
              return isVideoExt && !name.includes('_thumbs') && !name.includes('.thumbs');
            })
            .sort((a, b) => {
              const rank = (file: any) => {
                const name = String(file?.name || '').toLowerCase();
                const fmt = String(file?.format || '').toLowerCase();
                let score = 0;
                if (name.endsWith('.mp4')) score += 40;
                else if (name.endsWith('.webm')) score += 30;
                else if (name.endsWith('.m3u8')) score += 20;
                if (fmt.includes('h.264')) score += 30;
                else if (fmt.includes('mpeg4')) score += 15;
                if (!name.includes('512kb')) score += 8;
                return score;
              };
              return rank(b) - rank(a);
            });

          const subtitleFiles = files
            .filter(f => {
              const name = String(f?.name || '').toLowerCase();
              return (name.endsWith('.srt') || name.endsWith('.vtt')) && !name.includes('__ia_thumb');
            })
            .slice(0, 3);

          const candidateStreams: DiscoveredMediaStream[] = [];
          for (const vf of videoFiles.slice(0, 3)) {
            const fileName = String(vf.name || '');
            const encodedPath = fileName.split('/').map(seg => encodeURIComponent(seg)).join('/');
            const mediaUrl = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodedPath}`;
            if (!helpers.isAllowedMediaHost(mediaUrl) || helpers.isDirectoryDomain(mediaUrl)) continue;
            const probe = await helpers.verifyMediaStream(mediaUrl, false);
            const extKind = fileName.toLowerCase().endsWith('.webm')
              ? 'webm'
              : fileName.toLowerCase().endsWith('.m3u8')
                ? 'hls'
                : 'mp4';
            candidateStreams.push({
              kind: extKind,
              url: mediaUrl,
              label: String(vf.format || extKind.toUpperCase()),
              probeOk: Boolean(probe.body.ok),
              probeStatus: probe.body.status,
              contentType: probe.body.contentType,
              rangeSupported: probe.body.rangeSupported,
              corsSupported: probe.body.corsSupported,
              codecs: probe.body.codecs,
              moovPosition: probe.body.moovPosition,
              error: probe.body.error
            });
          }

          const embedUrl = `https://archive.org/embed/${encodeURIComponent(identifier)}`;
          const embedProbe = await helpers.verifyEmbedTarget(embedUrl);
          if (embedProbe.body.ok) {
            candidateStreams.push({
              kind: 'embed',
              url: embedUrl,
              label: 'Internet Archive Embed Player',
              probeOk: true,
              probeStatus: embedProbe.body.status,
              contentType: embedProbe.body.contentType
            });
          }

          const passingDirect = candidateStreams.filter(s => s.kind !== 'embed' && s.probeOk);
          const passingEmbed = candidateStreams.find(s => s.kind === 'embed' && s.probeOk);

          if (passingDirect.length === 0 && !passingEmbed) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: resolvedTitle,
              year: resolvedYear,
              itemUrl,
              reason: candidateStreams[0]?.error || 'No browser-compatible MP4, WebM, HLS, or embed stream passed verification.'
            });
            continue;
          }

          const runtimeSec =
            parseRuntimeSeconds(videoFiles[0]?.length) ||
            parseRuntimeSeconds(meta.runtime) ||
            0;

          if (runtimeSec > 0 && runtimeSec < 30) {
            rejectedCandidates.push({
              sourceRepository: 'Internet Archive',
              identifier,
              title: resolvedTitle,
              year: resolvedYear,
              itemUrl,
              reason: `Duration (${runtimeSec}s) is too short to be a valid film.`
            });
            continue;
          }

          const dedupeKey = `ia:${identifier}`;
          if (seenKeys.has(dedupeKey)) continue;
          seenKeys.add(dedupeKey);

          const primaryStream = passingDirect[0] || passingEmbed!;
          const rawDesc = Array.isArray(meta.description) ? meta.description[0] : meta.description;
          const cleanDesc = stripHtmlTags(String(rawDesc || '')).slice(0, 360) || `${resolvedTitle} (${resolvedYear}) from Internet Archive.`;
          const rawSubjects = Array.isArray(meta.subject)
            ? meta.subject
            : typeof meta.subject === 'string'
              ? meta.subject.split(/[;,]/)
              : [];
          const genres = rawSubjects
            .map((s: unknown) => String(s).trim())
            .filter(Boolean)
            .slice(0, 3);

          verifiedCandidates.push({
            candidateId: `ia-${identifier.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 48)}`,
            sourceRepository: 'Internet Archive',
            identifier,
            title: resolvedTitle,
            year: resolvedYear,
            language: normalizeLanguageCode(meta.language),
            genres,
            description: cleanDesc,
            itemUrl,
            posterUrl: `https://archive.org/services/img/${encodeURIComponent(identifier)}`,
            runtimeSeconds: runtimeSec || 3600,
            contentType: runtimeSec >= 40 * 60 || runtimeSec === 0 ? 'feature' : 'short',
            license,
            attribution: `${resolvedTitle} (${resolvedYear}) · ${license.normalizedLabel} via Internet Archive (${identifier}).`,
            playerType: primaryStream.kind === 'embed' ? 'embed' : primaryStream.kind === 'hls' ? 'hls' : 'mp4',
            primaryUrl: primaryStream.url,
            fallbackUrls: passingDirect.slice(1).map(s => s.url),
            qualitySources: passingDirect.map(s => ({ label: s.label, url: s.url })),
            embedUrl: passingEmbed?.url,
            subtitles: subtitleFiles.map(sf => ({
              label: String(sf.name || '').toLowerCase().includes('asr') ? 'English (Auto-captions)' : 'Subtitles',
              lang: 'en',
              url: `https://archive.org/download/${encodeURIComponent(identifier)}/${String(sf.name).split('/').map((seg: string) => encodeURIComponent(seg)).join('/')}`
            })),
            streams: candidateStreams,
            primaryProbeOk: primaryStream.probeOk,
            primaryProbeError: primaryStream.error
          });
        }
      }
    } catch {
      // Keep discovery resilient if one repository times out
    }
  }

  // 2. Wikimedia Commons discovery
  if (sanitizedSolrTerm && verifiedCandidates.length < maxCandidates) {
    try {
      const wcSearchUrl =
        `https://commons.wikimedia.org/w/api.php?action=query&list=search` +
        `&srsearch=${encodeURIComponent(`filetype:video ${sanitizedSolrTerm}`)}` +
        `&srnamespace=6&srlimit=8&format=json&origin=*`;
      const wcRes = await fetch(wcSearchUrl, {
        headers: { 'User-Agent': DISCOVERY_UA },
        signal: AbortSignal.timeout(9000)
      });

      if (wcRes.ok) {
        const wcData = (await wcRes.json()) as { query?: { search?: Array<{ title?: string }> } };
        const titles = (wcData?.query?.search || []).map(s => s.title).filter((t): t is string => Boolean(t));

        if (titles.length > 0) {
          const infoUrl =
            `https://commons.wikimedia.org/w/api.php?action=query` +
            `&titles=${encodeURIComponent(titles.slice(0, 6).join('|'))}` +
            `&prop=imageinfo&iiprop=url|mime|size|extmetadata&format=json&origin=*`;
          const infoRes = await fetch(infoUrl, {
            headers: { 'User-Agent': DISCOVERY_UA },
            signal: AbortSignal.timeout(9000)
          });

          if (infoRes.ok) {
            const infoData = (await infoRes.json()) as { query?: { pages?: Record<string, any> } };
            const pages = Object.values(infoData?.query?.pages || {});

            for (const page of pages) {
              if (verifiedCandidates.length >= maxCandidates) break;
              const pageTitle = String(page?.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
              const ii = Array.isArray(page?.imageinfo) ? page.imageinfo[0] : null;
              if (!ii?.url) continue;

              const itemUrl = String(ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(String(page.title || ''))}`);
              const mediaUrl = String(ii.url).split('?')[0];
              const mime = String(ii.mime || '').toLowerCase();

              if (!mime.includes('webm') && !mime.includes('mp4')) {
                rejectedCandidates.push({
                  sourceRepository: 'Wikimedia Commons',
                  identifier: String(page.title || pageTitle),
                  title: pageTitle,
                  itemUrl,
                  reason: `Format (${mime || 'unknown'}) is not browser-universal MP4 or WebM.`
                });
                continue;
              }

              if (tokenOverlapScore(cleanQuery, pageTitle) < 0.5) {
                rejectedCandidates.push({
                  sourceRepository: 'Wikimedia Commons',
                  identifier: String(page.title || pageTitle),
                  title: pageTitle,
                  itemUrl,
                  reason: 'Wikimedia file title does not match requested movie.'
                });
                continue;
              }

              const ext = ii.extmetadata || {};
              const licShort = ext.LicenseShortName?.value || ext.License?.value || '';
              const licUrl = ext.LicenseUrl?.value || '';
              const licTerms = ext.UsageTerms?.value || '';
              const license = inspectLicenseCompatibility(licShort, licUrl, licTerms);

              if (!license.compatible) {
                rejectedCandidates.push({
                  sourceRepository: 'Wikimedia Commons',
                  identifier: String(page.title || pageTitle),
                  title: pageTitle,
                  itemUrl,
                  reason: license.reason
                });
                continue;
              }

              if (!helpers.isAllowedMediaHost(mediaUrl) || helpers.isDirectoryDomain(mediaUrl)) continue;
              const probe = await helpers.verifyMediaStream(mediaUrl, false);
              if (!probe.body.ok) {
                rejectedCandidates.push({
                  sourceRepository: 'Wikimedia Commons',
                  identifier: String(page.title || pageTitle),
                  title: pageTitle,
                  itemUrl,
                  reason: probe.body.error || 'Stream verification failed on Wikimedia Commons asset.'
                });
                continue;
              }

              const runtimeSec = Math.round(Number(ii.duration || 0)) || 600;
              const yearMatch = pageTitle.match(/\b(18\d{2}|19\d{2}|20\d{2})\b/);
              const resolvedYear = yearMatch ? Number(yearMatch[1]) : targetYear || 2000;
              if (targetYear && Math.abs(resolvedYear - targetYear) > 2) {
                rejectedCandidates.push({
                  sourceRepository: 'Wikimedia Commons',
                  identifier: String(page.title || pageTitle),
                  title: pageTitle,
                  year: resolvedYear,
                  itemUrl,
                  reason: `Year mismatch (${resolvedYear} vs ${targetYear}).`
                });
                continue;
              }

              const artist = stripHtmlTags(String(ext.Artist?.value || 'Wikimedia Commons Contributor'));
              const desc = stripHtmlTags(String(ext.ImageDescription?.value || '')).slice(0, 320) || `${pageTitle} (${resolvedYear}) from Wikimedia Commons.`;
              const idSlug = `wc-${String(page.pageid || pageTitle).toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 44)}`;
              if (seenKeys.has(idSlug)) continue;
              seenKeys.add(idSlug);

              const kind: 'mp4' | 'webm' = mime.includes('webm') ? 'webm' : 'mp4';
              verifiedCandidates.push({
                candidateId: idSlug,
                sourceRepository: 'Wikimedia Commons',
                identifier: String(page.title || pageTitle),
                title: pageTitle,
                year: resolvedYear,
                language: 'en',
                genres: [],
                description: desc,
                itemUrl,
                runtimeSeconds: runtimeSec,
                contentType: runtimeSec >= 40 * 60 ? 'feature' : 'short',
                license,
                attribution: `${pageTitle} (${resolvedYear}) · ${artist} · ${license.normalizedLabel} via Wikimedia Commons.`,
                playerType: 'mp4',
                primaryUrl: mediaUrl,
                fallbackUrls: [],
                qualitySources: [{ label: `${kind.toUpperCase()} (Wikimedia Commons)`, url: mediaUrl }],
                subtitles: [],
                streams: [
                  {
                    kind,
                    url: mediaUrl,
                    label: `${kind.toUpperCase()} (${mime})`,
                    probeOk: true,
                    probeStatus: probe.body.status,
                    contentType: probe.body.contentType,
                    rangeSupported: probe.body.rangeSupported,
                    corsSupported: probe.body.corsSupported,
                    codecs: probe.body.codecs,
                    moovPosition: probe.body.moovPosition
                  }
                ],
                primaryProbeOk: true
              });
            }
          }
        }
      }
    } catch {
      // Resilient fallback if Wikimedia times out
    }
  }

  return {
    query: cleanQuery,
    year: targetYear,
    verifiedCandidates,
    rejectedCandidates,
    searchedRepositories: ['Internet Archive', 'Wikimedia Commons']
  };
}
