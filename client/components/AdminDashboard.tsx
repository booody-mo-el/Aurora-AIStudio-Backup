import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle,
  CloudUpload,
  Edit3,
  Film as FilmIcon,
  Flag,
  Link2,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Trash2,
  XCircle
} from 'lucide-react';
import {
  classifyMoviePlayback,
  formatRuntime,
  resolveFreeFilmSources
} from '../catalog';
import VideoPlayer from './VideoPlayer';
import type {
  Film,
  FreeFilm,
  HostedVideoAsset,
  SourceProbe,
  SourceRuntimeStatus
} from '../types';

type AdminDashboardProps = {
  supabaseAccessToken?: string;
  userEmail?: string;
  builtinSources: FreeFilm[];
  allCatalogFilms: FreeFilm[];
  discoveredMovies: Film[];
  sourceRuntimeChecks: Record<string, SourceRuntimeStatus>;
  onSourcesUpdated: () => void;
  onOpenAuth: () => void;
};

type HostingProviderComparison = {
  id: string;
  name: string;
  selected: boolean;
  storageCost: string;
  bandwidthCost: string;
  transcodingCost: string;
  hlsSupport: string;
  apiIntegration: string;
  management: string;
};

type HostingStatusResponse = {
  ok: boolean;
  selectedProvider: 'bunny-stream';
  configured: boolean;
  missingEnvVars: string[];
  cdnHostname: string | null;
  comparison: HostingProviderComparison[];
  assets: HostedVideoAsset[];
};

type AdminOverview = {
  analytics: {
    playbackStarts: number;
    playbackCompletions: number;
    searches: number;
    detailViews: number;
    recentEvents: { type: string; label: string; at: string }[];
  };
  customSourcesCount: number;
  activeCustomSourcesCount: number;
  disabledBuiltinCount: number;
  openReportsCount: number;
  totalReportsCount: number;
  hostedVideosCount?: number;
  readyHostedVideosCount?: number;
  failedSourcesCount?: number;
  sourceRuntimeChecks?: Record<string, SourceRuntimeStatus>;
  featuredConfig: {
    heroTmdbIds: number[];
    curatedShelfTitle: string;
    disabledSourceIds: string[];
  };
  configHealth?: {
    adminPasscodeConfigured: boolean;
    adminPasscodeLengthOk: boolean;
    adminEmailsConfigured: boolean;
    adminEmailsCount: number;
    adminSessionSecretConfigured: boolean;
    adminSessionSecretStrong: boolean;
    tmdbConfigured: boolean;
    watchmodeConfigured?: boolean;
    bunnyStreamConfigured?: boolean;
    supabaseConfigured: boolean;
    supabaseServiceRoleConfigured?: boolean;
    supabaseTablesReady?: boolean;
    persistenceMode?: 'supabase+disk' | 'disk';
  };
};

type ReportItem = {
  id: string;
  targetType: 'title' | 'review' | 'source';
  targetId: string;
  reason: string;
  reporter: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
};

export default function AdminDashboard({
  supabaseAccessToken,
  userEmail,
  builtinSources,
  allCatalogFilms,
  discoveredMovies,
  sourceRuntimeChecks,
  onSourcesUpdated,
  onOpenAuth
}: AdminDashboardProps) {
  // Signed admin session token stored in React memory only (never localStorage)
  const [adminBearer, setAdminBearer] = useState<string>('');
  const [authenticated, setAuthenticated] = useState(false);
  const [actor, setActor] = useState('');
  const [emailAuthorized, setEmailAuthorized] = useState(false);
  const [adminEmailsConfigured, setAdminEmailsConfigured] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [sessionSecretConfigured, setSessionSecretConfigured] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState<'overview' | 'sources' | 'featured' | 'reports'>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [customSources, setCustomSources] = useState<any[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [hostingStatus, setHostingStatus] = useState<HostingStatusResponse | null>(null);
  const [auditRunning, setAuditRunning] = useState(false);
  const [auditSummary, setAuditSummary] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState('');

  // New / edit / linked stream source form
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [srcLinkedId, setSrcLinkedId] = useState('');
  const [srcTitle, setSrcTitle] = useState('');
  const [srcYear, setSrcYear] = useState('1960');
  const [srcTmdbId, setSrcTmdbId] = useState('');
  const [srcVideoUrl, setSrcVideoUrl] = useState('');
  const [srcFallbackUrl, setSrcFallbackUrl] = useState('');
  const [srcPlayerType, setSrcPlayerType] = useState<'mp4' | 'hls' | 'embed'>('mp4');
  const [srcContentType, setSrcContentType] = useState<'feature' | 'short'>('feature');
  const [srcCompleteness, setSrcCompleteness] = useState<'complete' | 'incomplete'>('complete');
  const [srcSourceVerified, setSrcSourceVerified] = useState<boolean>(true);
  const [srcItemUrl, setSrcItemUrl] = useState('');
  const [srcRightsUrl, setSrcRightsUrl] = useState('https://creativecommons.org/publicdomain/mark/1.0/');
  const [srcRuntime, setSrcRuntime] = useState('4500');
  const [srcProvider, setSrcProvider] = useState('Internet Archive');
  const [srcSubtitleUrl, setSrcSubtitleUrl] = useState('');
  const [srcDesc, setSrcDesc] = useState('');

  // Stream test & inline player verification state
  const [testingSourceId, setTestingSourceId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<
    Record<string, SourceProbe & { ok?: boolean; statusCode?: number; embeddable?: boolean; checkedAt?: string }>
  >({});
  const [previewFilm, setPreviewFilm] = useState<FreeFilm | null>(null);
  const sourceFormRef = React.useRef<HTMLFormElement | null>(null);
  const uploadFormRef = React.useRef<HTMLFormElement | null>(null);

  // Bunny Stream upload workflow state
  const [uploadLinkedSourceId, setUploadLinkedSourceId] = useState('');
  const [uploadTmdbId, setUploadTmdbId] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadRightsConfirmed, setUploadRightsConfirmed] = useState(false);
  const [uploadRightsLabel, setUploadRightsLabel] = useState('Public Domain / Licensed Rights');
  const [uploadRightsUrl, setUploadRightsUrl] = useState('https://creativecommons.org/publicdomain/mark/1.0/');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadStepMsg, setUploadStepMsg] = useState('');
  const [assetLinkTargets, setAssetLinkTargets] = useState<Record<string, string>>({});

  // Featured settings form
  const [heroIdsInput, setHeroIdsInput] = useState('');
  const [shelfTitleInput, setShelfTitleInput] = useState('Watch full movies free');

  const mergedRuntimeChecks = useMemo<Record<string, SourceRuntimeStatus>>(
    () => ({
      ...sourceRuntimeChecks,
      ...(overview?.sourceRuntimeChecks || {})
    }),
    [sourceRuntimeChecks, overview?.sourceRuntimeChecks]
  );

  // Catalog intelligence summary across built-in/custom catalog + TMDB discovered titles
  const intelligence = useMemo(() => {
    const knownTmdbIds = new Set<number>();
    let directPlayableCount = 0;
    let embedPlayableCount = 0;
    let catalogUnavailableCount = 0;
    const playableCatalogEntries: FreeFilm[] = [];
    const incompleteCatalogEntries: FreeFilm[] = [];

    for (const entry of allCatalogFilms) {
      if (entry.tmdbId) knownTmdbIds.add(entry.tmdbId);
      const resolved = resolveFreeFilmSources(entry);
      const hasDirect = resolved.some(s => s.kind !== 'embed');
      const hasEmbed = resolved.some(s => s.kind === 'embed');

      if (entry.sourceVerified && entry.completeness === 'complete' && (hasDirect || hasEmbed)) {
        playableCatalogEntries.push(entry);
        if (hasDirect) directPlayableCount += 1;
        else if (hasEmbed) embedPlayableCount += 1;
      } else {
        catalogUnavailableCount += 1;
        incompleteCatalogEntries.push(entry);
      }
    }

    let metadataOnlyCount = 0;
    let discoveredUnavailableCount = 0;
    const unmatchedDiscovered = discoveredMovies.filter(m => !knownTmdbIds.has(m.id));
    const moviesNeedingSources: Film[] = [];

    for (const m of unmatchedDiscovered) {
      const cls = classifyMoviePlayback(m, allCatalogFilms);
      if (cls.playbackTier === 'Verified direct playable video') directPlayableCount += 1;
      else if (cls.playbackTier === 'Authorized embeddable player') embedPlayableCount += 1;
      else if (cls.playbackTier === 'No playable source currently available') {
        metadataOnlyCount += 1;
        if ((m.media_type || 'movie') === 'movie') moviesNeedingSources.push(m);
      } else {
        discoveredUnavailableCount += 1;
        if ((m.media_type || 'movie') === 'movie') moviesNeedingSources.push(m);
      }
    }

    const failedSourcesCount = Object.values(mergedRuntimeChecks).filter(
      s => s.urlCheckOk === false || s.browserPlaybackOk === false
    ).length;

    const urlPassedCount = Object.values(mergedRuntimeChecks).filter(s => s.urlCheckOk === true).length;
    const browserVerifiedCount = Object.values(mergedRuntimeChecks).filter(s => s.browserPlaybackOk === true).length;

    const assets = hostingStatus?.assets || [];
    const readyAssets = assets.filter(a => a.status === 'ready').length;
    const processingAssets = assets.filter(a => ['queued', 'uploading', 'processing', 'encoding'].includes(a.status)).length;
    const failedAssets = assets.filter(a => a.status === 'failed').length;

    return {
      totalCatalogMovies: allCatalogFilms.length + unmatchedDiscovered.length,
      directPlayableCount,
      embedPlayableCount,
      metadataOnlyCount,
      catalogUnavailableCount: catalogUnavailableCount + discoveredUnavailableCount,
      withoutPlayableSourceCount: catalogUnavailableCount + metadataOnlyCount + discoveredUnavailableCount,
      failedSourcesCount,
      urlPassedCount,
      browserVerifiedCount,
      readyAssets,
      processingAssets,
      failedAssets,
      playableCatalogEntries,
      incompleteCatalogEntries,
      moviesNeedingSources
    };
  }, [allCatalogFilms, discoveredMovies, mergedRuntimeChecks, hostingStatus?.assets]);

  async function checkStatus(tokenOverride?: string) {
    setLoading(true);
    const signedAdminToken = tokenOverride ?? adminBearer;
    const headers: Record<string, string> = {};
    if (supabaseAccessToken) headers.Authorization = `Bearer ${supabaseAccessToken}`;
    if (signedAdminToken) headers['X-Admin-Token'] = signedAdminToken;

    try {
      const res = await fetch('/api/admin/status', { headers });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setActor(data.actor || '');
      setEmailAuthorized(Boolean(data.emailAuthorized));
      setAdminEmailsConfigured(Boolean(data.adminEmailsConfigured));
      setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
      setSessionSecretConfigured(data.sessionSecretConfigured !== false);
      setNeedsBootstrap(Boolean(data.needsBootstrap));

      if (data.authenticated && signedAdminToken) {
        await loadAdminData(signedAdminToken);
      } else if (
        !data.authenticated &&
        data.emailAuthorized &&
        !data.envPasscodeConfigured &&
        !data.needsBootstrap &&
        data.sessionSecretConfigured &&
        supabaseAccessToken
      ) {
        const sessRes = await fetch('/api/admin/session', {
          method: 'POST',
          headers: { Authorization: `Bearer ${supabaseAccessToken}` }
        });
        if (sessRes.ok) {
          const sessData = await sessRes.json();
          if (sessData.token) {
            setAdminBearer(sessData.token);
            setAuthenticated(true);
            setActor(sessData.actor || userEmail || 'admin');
            await loadAdminData(sessData.token);
          }
        }
      }
    } catch {
      setAuthError('Could not connect to admin service.');
    } finally {
      setLoading(false);
    }
  }

  async function loadAdminData(signedToken: string) {
    const headers = { Authorization: `Bearer ${signedToken}` };
    const [ovRes, srcRes, repRes, hostRes] = await Promise.all([
      fetch('/api/admin/overview', { headers }),
      fetch('/api/admin/sources', { headers }),
      fetch('/api/admin/reports', { headers }),
      fetch('/api/admin/hosting/status', { headers })
    ]);
    if (ovRes.ok) {
      const ov = await ovRes.json();
      setOverview(ov);
      setHeroIdsInput((ov.featuredConfig?.heroTmdbIds || []).join(', '));
      setShelfTitleInput(ov.featuredConfig?.curatedShelfTitle || 'Watch full movies free');
    } else if (ovRes.status === 401 || ovRes.status === 403) {
      setAdminBearer('');
      setAuthenticated(false);
    }
    if (srcRes.ok) {
      const s = await srcRes.json();
      setCustomSources(s.sources || []);
    }
    if (repRes.ok) {
      const r = await repRes.json();
      setReports(r.reports || []);
    }
    if (hostRes.ok) {
      const h = (await hostRes.json()) as HostingStatusResponse;
      setHostingStatus(h);
    }
  }

  useEffect(() => {
    if (!supabaseAccessToken) {
      setAdminBearer('');
    }
    checkStatus(!supabaseAccessToken ? '' : undefined);
  }, [supabaseAccessToken]);

  async function handleAdminAuth(event: React.FormEvent) {
    event.preventDefault();
    setAuthError('');
    const endpoint = needsBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (supabaseAccessToken) headers.Authorization = `Bearer ${supabaseAccessToken}`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ passcode })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
        return;
      }
      setAdminBearer(data.token);
      setPasscode('');
      await checkStatus(data.token);
    } catch {
      setAuthError('Request failed.');
    }
  }

  function handleSelectExistingForSource(selectedId: string) {
    setSrcLinkedId(selectedId);
    const match = allCatalogFilms.find(f => f.id === selectedId);
    if (!match) return;
    setSrcTitle(match.title);
    setSrcYear(String(match.year));
    setSrcTmdbId(match.tmdbId ? String(match.tmdbId) : '');
    setSrcRuntime(String(match.runtimeSeconds || 4500));
    setSrcContentType(match.contentType);
    setSrcItemUrl(match.itemUrl || '');
    setSrcRightsUrl(match.rightsUrl || 'https://creativecommons.org/publicdomain/mark/1.0/');
    setSrcDesc(match.description || '');
  }

  function handleSelectExistingForUpload(selectedId: string) {
    setUploadLinkedSourceId(selectedId);
    const match = allCatalogFilms.find(f => f.id === selectedId);
    if (!match) return;
    setUploadTitle(match.title);
    setUploadTmdbId(match.tmdbId ? String(match.tmdbId) : '');
    if (match.rightsLabel) setUploadRightsLabel(match.rightsLabel);
    if (match.rightsUrl) setUploadRightsUrl(match.rightsUrl);
  }

  async function runCatalogAudit() {
    setAuditRunning(true);
    setAuditSummary('');
    try {
      const items = allCatalogFilms.slice(0, 60).map(entry => {
        const resolved = resolveFreeFilmSources(entry);
        const primary = resolved[0];
        const fallbackUrl = entry.videoUrl || entry.embedUrl || '';
        return {
          id: entry.id,
          title: entry.title,
          url: primary?.url || fallbackUrl,
          kind: primary?.kind === 'embed' ? 'embed' : 'media'
        };
      });
      const res = await fetch('/api/catalog/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuditSummary(data.error || 'Audit failed.');
        return;
      }
      setAuditSummary(
        `URL & Header Audit complete: ${data.verifiedCount}/${data.total} passed URL checks, ${data.failedCount} failed.`
      );
      await loadAdminData(adminBearer);
      onSourcesUpdated();
    } catch {
      setAuditSummary('Could not complete live URL audit.');
    } finally {
      setAuditRunning(false);
    }
  }

  function resetSourceForm() {
    setEditingSourceId(null);
    setSrcLinkedId('');
    setSrcTitle('');
    setSrcYear('1960');
    setSrcTmdbId('');
    setSrcVideoUrl('');
    setSrcFallbackUrl('');
    setSrcPlayerType('mp4');
    setSrcContentType('feature');
    setSrcCompleteness('complete');
    setSrcSourceVerified(true);
    setSrcItemUrl('');
    setSrcRightsUrl('https://creativecommons.org/publicdomain/mark/1.0/');
    setSrcRuntime('4500');
    setSrcProvider('Internet Archive');
    setSrcSubtitleUrl('');
    setSrcDesc('');
  }

  function startEditingCustomSource(src: any) {
    setEditingSourceId(src.id);
    setSrcLinkedId(src.linkedSourceId || '');
    setSrcTitle(src.title || '');
    setSrcYear(String(src.year || 1960));
    setSrcTmdbId(src.tmdbId ? String(src.tmdbId) : '');
    setSrcVideoUrl(src.videoUrl || src.embedUrl || '');
    setSrcFallbackUrl(Array.isArray(src.fallbackUrls) ? src.fallbackUrls.join(', ') : '');
    setSrcPlayerType(src.playerType === 'hls' || src.playerType === 'embed' ? src.playerType : 'mp4');
    setSrcContentType(src.contentType === 'short' ? 'short' : 'feature');
    setSrcCompleteness(src.completeness === 'incomplete' ? 'incomplete' : 'complete');
    setSrcSourceVerified(src.sourceVerified !== false);
    setSrcItemUrl(src.itemUrl || '');
    setSrcRightsUrl(src.rightsUrl || 'https://creativecommons.org/publicdomain/mark/1.0/');
    setSrcRuntime(String(src.runtimeSeconds || 4500));
    setSrcProvider(src.provider || 'Internet Archive');
    setSrcSubtitleUrl(Array.isArray(src.subtitles) && src.subtitles[0]?.url ? src.subtitles[0].url : '');
    setSrcDesc(src.description || '');
    sourceFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function prefillSourceForMovie(movie: Film) {
    resetSourceForm();
    const yr = (movie.release_date || movie.first_air_date || '').slice(0, 4);
    setSrcTitle(movie.title || movie.name || '');
    setSrcYear(/^\d{4}$/.test(yr) ? yr : '2020');
    setSrcTmdbId(String(movie.id));
    setSrcDesc(movie.overview || '');
    setSrcRuntime(String((movie.runtime || 90) * 60));
    sourceFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function prefillUploadForMovie(movie: Film) {
    setUploadLinkedSourceId('');
    setUploadTitle(movie.title || movie.name || '');
    setUploadTmdbId(String(movie.id));
    uploadFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function testSourceStream(entry: FreeFilm) {
    const resolved = resolveFreeFilmSources(entry);
    const primary = resolved[0];
    const targetUrl = primary?.url || entry.videoUrl || entry.embedUrl || '';
    if (!targetUrl) {
      setTestResults(prev => ({
        ...prev,
        [entry.id]: {
          status: 'failed',
          ok: false,
          error: 'No direct stream or embed URL configured.',
          checkedAt: new Date().toLocaleTimeString()
        }
      }));
      return;
    }

    setTestingSourceId(entry.id);
    try {
      const kindParam = primary?.kind === 'embed' ? '&type=embed' : '';
      const res = await fetch(`/api/free-films/verify?fresh=1&url=${encodeURIComponent(targetUrl)}${kindParam}`);
      const data = await res.json();
      setTestResults(prev => ({
        ...prev,
        [entry.id]: {
          status: data.ok ? 'verified' : 'failed',
          ok: Boolean(data.ok),
          statusCode: data.status ?? res.status,
          format: data.format,
          contentType: data.contentType,
          contentLength: data.contentLength,
          rangeSupported: data.rangeSupported,
          corsSupported: data.corsSupported,
          codecs: data.codecs,
          hlsVerified: data.hlsVerified,
          embeddable: data.embeddable,
          error: data.error,
          checkedAt: new Date().toLocaleTimeString()
        }
      }));
      await loadAdminData(adminBearer);
      onSourcesUpdated();
    } catch {
      setTestResults(prev => ({
        ...prev,
        [entry.id]: {
          status: 'failed',
          ok: false,
          error: 'Stream verification request failed.',
          checkedAt: new Date().toLocaleTimeString()
        }
      }));
    } finally {
      setTestingSourceId(null);
    }
  }

  async function addSource(event: React.FormEvent) {
    event.preventDefault();
    setStatusMsg('');
    const payload = {
      linkedSourceId: srcLinkedId || undefined,
      title: srcTitle,
      year: Number(srcYear),
      tmdbId: srcTmdbId ? Number(srcTmdbId) : undefined,
      videoUrl: srcVideoUrl,
      embedUrl: srcPlayerType === 'embed' ? srcVideoUrl : undefined,
      fallbackUrls: srcFallbackUrl.trim()
        ? srcFallbackUrl.split(',').map(s => s.trim()).filter(Boolean)
        : [],
      playerType: srcPlayerType,
      contentType: srcContentType,
      completeness: srcCompleteness,
      sourceVerified: srcSourceVerified,
      itemUrl: srcItemUrl,
      rightsUrl: srcRightsUrl,
      runtimeSeconds: Number(srcRuntime),
      provider: srcProvider,
      description: srcDesc,
      subtitles: srcSubtitleUrl.trim()
        ? [{ label: 'English', lang: 'en', url: srcSubtitleUrl.trim() }]
        : []
    };

    const isEdit = Boolean(editingSourceId);
    const endpoint = isEdit ? `/api/admin/sources/${encodeURIComponent(editingSourceId!)}` : '/api/admin/sources';
    const res = await fetch(endpoint, {
      method: isEdit ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminBearer}`
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || `Failed to ${isEdit ? 'update' : 'add'} source`);
      return;
    }
    resetSourceForm();
    setStatusMsg(isEdit ? 'Streaming source updated and merged into catalog.' : 'Verified streaming source saved and merged into catalog.');
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function toggleCustomSource(id: string, active: boolean) {
    await fetch(`/api/admin/sources/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminBearer}` },
      body: JSON.stringify({ active: !active })
    });
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function deleteCustomSource(id: string) {
    if (editingSourceId === id) resetSourceForm();
    await fetch(`/api/admin/sources/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminBearer}` }
    });
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function handleHostedUpload(event: React.FormEvent) {
    event.preventDefault();
    setUploadStepMsg('');

    if (!uploadTitle.trim()) {
      setUploadStepMsg('Enter a movie or video title.');
      return;
    }
    if (!uploadRightsConfirmed) {
      setUploadStepMsg('You must confirm Aurora holds legal rights or open-license authorization before uploading.');
      return;
    }
    if (!uploadFile) {
      setUploadStepMsg('Select a video file to upload.');
      return;
    }

    setUploadBusy(true);
    try {
      setUploadStepMsg('Step 1/3: Creating Bunny Stream video asset…');
      const createRes = await fetch('/api/admin/hosting/videos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminBearer}`
        },
        body: JSON.stringify({
          title: uploadTitle.trim(),
          tmdbId: uploadTmdbId ? Number(uploadTmdbId) : undefined,
          linkedSourceId: uploadLinkedSourceId || undefined,
          rightsConfirmed: uploadRightsConfirmed,
          rightsLabel: uploadRightsLabel.trim(),
          rightsUrl: uploadRightsUrl.trim(),
          fileName: uploadFile.name,
          fileSizeBytes: uploadFile.size
        })
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData.asset) {
        setUploadStepMsg(createData.error || 'Could not create hosted video asset.');
        return;
      }

      const assetId = createData.asset.id as string;
      setUploadStepMsg('Step 2/3: Uploading video binary securely via Aurora server…');
      const uploadRes = await fetch(`/api/admin/hosting/videos/${encodeURIComponent(assetId)}/upload`, {
        method: 'PUT',
        headers: {
          'Content-Type': uploadFile.type || 'application/octet-stream',
          Authorization: `Bearer ${adminBearer}`
        },
        body: uploadFile
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        setUploadStepMsg(uploadData.error || 'Video upload failed.');
        await loadAdminData(adminBearer);
        return;
      }

      setUploadStepMsg('Step 3/3: Syncing transcode status and HLS playback URL…');
      await fetch(`/api/admin/hosting/videos/${encodeURIComponent(assetId)}/sync`, {
        headers: { Authorization: `Bearer ${adminBearer}` }
      });

      setUploadStepMsg('Upload received by Bunny Stream. Use Sync Status until status reads ready.');
      setUploadFile(null);
      setUploadTitle('');
      setUploadTmdbId('');
      setUploadLinkedSourceId('');
      setUploadRightsConfirmed(false);
      await loadAdminData(adminBearer);
      onSourcesUpdated();
    } catch {
      setUploadStepMsg('Upload workflow encountered a network error.');
    } finally {
      setUploadBusy(false);
    }
  }

  async function syncHostedAsset(id: string) {
    setUploadStepMsg('');
    const res = await fetch(`/api/admin/hosting/videos/${encodeURIComponent(id)}/sync`, {
      headers: { Authorization: `Bearer ${adminBearer}` }
    });
    const data = await res.json();
    if (!res.ok) {
      setUploadStepMsg(data.error || 'Could not sync hosted video status.');
      return;
    }
    setUploadStepMsg(`Asset "${data.asset.title}" status: ${data.asset.status} (${data.asset.encodeProgress}% encoded).`);
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function linkHostedAsset(asset: HostedVideoAsset) {
    const targetId = assetLinkTargets[asset.id] || asset.linkedSourceId || '';
    if (!targetId && !asset.tmdbId) {
      setUploadStepMsg('Select an existing Aurora movie before linking.');
      return;
    }
    const targetFilm = allCatalogFilms.find(f => f.id === targetId);
    const res = await fetch(`/api/admin/hosting/videos/${encodeURIComponent(asset.id)}/link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminBearer}`
      },
      body: JSON.stringify({
        linkedSourceId: targetId || undefined,
        tmdbId: targetFilm?.tmdbId || asset.tmdbId,
        year: targetFilm?.year,
        contentType: targetFilm?.contentType || 'feature'
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setUploadStepMsg(data.error || 'Could not link asset to movie.');
      return;
    }
    setUploadStepMsg(`Linked HLS stream for "${asset.title}" without duplicating catalog entries.`);
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function deleteHostedAsset(id: string) {
    await fetch(`/api/admin/hosting/videos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminBearer}` }
    });
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function saveFeatured(event: React.FormEvent) {
    event.preventDefault();
    const heroTmdbIds = heroIdsInput
      .split(',')
      .map(s => Number(s.trim()))
      .filter(n => Number.isInteger(n) && n > 0);
    const res = await fetch('/api/admin/featured', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminBearer}` },
      body: JSON.stringify({
        heroTmdbIds,
        curatedShelfTitle: shelfTitleInput,
        disabledSourceIds: overview?.featuredConfig?.disabledSourceIds || []
      })
    });
    if (res.ok) {
      setStatusMsg('Featured settings updated.');
      await loadAdminData(adminBearer);
      onSourcesUpdated();
    }
  }

  async function toggleBuiltinDisabled(id: string) {
    const current = overview?.featuredConfig?.disabledSourceIds || [];
    const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
    await fetch('/api/admin/featured', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminBearer}` },
      body: JSON.stringify({
        heroTmdbIds: overview?.featuredConfig?.heroTmdbIds || [],
        curatedShelfTitle: overview?.featuredConfig?.curatedShelfTitle || 'Watch full movies free',
        disabledSourceIds: next
      })
    });
    await loadAdminData(adminBearer);
    onSourcesUpdated();
  }

  async function updateReportStatus(id: string, status: 'resolved' | 'dismissed') {
    await fetch(`/api/admin/reports/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminBearer}` },
      body: JSON.stringify({ status })
    });
    await loadAdminData(adminBearer);
  }

  if (loading) {
    return (
      <main className="searchPage">
        <p className="eyebrow"><ShieldCheck size={14} /> ADMINISTRATION</p>
        <h1>Admin <span>Dashboard</span></h1>
        <p className="muted">Verifying administrator session…</p>
      </main>
    );
  }

  if (!authenticated) {
    const mustSignInWithAdminEmail = adminEmailsConfigured && !supabaseAccessToken;
    const signedInButDenied = adminEmailsConfigured && Boolean(supabaseAccessToken) && !emailAuthorized;

    return (
      <main className="searchPage">
        <p className="eyebrow"><Lock size={14} /> PROTECTED ADMINISTRATION</p>
        <h1>Admin <span>Authorization</span></h1>

        {!sessionSecretConfigured ? (
          <div className="empty">
            <Lock />
            <h2>Admin sessions unavailable</h2>
            <p>The server administrator session secret is not configured. Add it in environment settings and restart the server.</p>
          </div>
        ) : mustSignInWithAdminEmail ? (
          <div className="empty">
            <Lock />
            <h2>Sign in with an authorized email</h2>
            <p>Access to the admin dashboard is restricted to verified administrator accounts.</p>
            <button type="button" className="primary" onClick={onOpenAuth}>Sign in to Aurora</button>
          </div>
        ) : signedInButDenied ? (
          <div className="empty">
            <Lock />
            <h2>Access denied</h2>
            <p>
              {userEmail
                ? `The account "${userEmail}" is not authorized for administrator access, or its email has not been verified yet.`
                : 'This account is not authorized for administrator access.'}
            </p>
          </div>
        ) : (
          <>
            <p className="pageIntro muted">
              {userEmail
                ? `Verified administrator account: ${userEmail}. Enter the administrator passcode to issue a signed admin session.`
                : 'Administrator privileges are enforced on the server. Enter your administrator passcode to continue.'}
            </p>

            <form className="profileEditorCard" onSubmit={handleAdminAuth}>
              <h2>{needsBootstrap ? 'Claim First-Run Admin Passcode' : 'Administrator Sign In'}</h2>
              <p className="muted">
                {needsBootstrap
                  ? 'Set an initial passcode (min 8 characters) to lock and manage the admin console.'
                  : envPasscodeConfigured
                    ? 'Passcode and session verification are enforced server-side with signed tokens.'
                    : 'Enter your administrator passcode.'}
              </p>
              <label className="authField">
                <span>{needsBootstrap ? 'Create admin passcode' : 'Administrator passcode'}</span>
                <input
                  type="password"
                  minLength={8}
                  required
                  autoComplete="current-password"
                  placeholder="At least 8 characters"
                  value={passcode}
                  onChange={e => setPasscode(e.target.value)}
                />
              </label>
              {authError && <p className="formMsg">{authError}</p>}
              <button type="submit" className="primary">
                {needsBootstrap ? 'Set Passcode & Enter' : 'Unlock Dashboard'}
              </button>
            </form>
          </>
        )}
      </main>
    );
  }

  return (
    <main className="searchPage adminPage">
      <div className="archiveFilmTop">
        <div>
          <p className="eyebrow"><ShieldCheck size={14} /> ADMIN CONSOLE · {actor}</p>
          <h1>Platform <span>Administration</span></h1>
        </div>
        {adminBearer && (
          <button className="secondary" onClick={() => { setAdminBearer(''); setAuthenticated(false); }}>
            Lock Admin Session
          </button>
        )}
      </div>

      <div className="freeFilmFilter" role="tablist">
        <button className={tab === 'overview' ? 'selected' : ''} onClick={() => setTab('overview')}>
          <BarChart3 size={13} /> Overview &amp; Analytics
        </button>
        <button className={tab === 'sources' ? 'selected' : ''} onClick={() => setTab('sources')}>
          <FilmIcon size={13} /> Streaming Sources ({allCatalogFilms.length})
        </button>
        <button className={tab === 'featured' ? 'selected' : ''} onClick={() => setTab('featured')}>
          Featured &amp; Categories
        </button>
        <button className={tab === 'reports' ? 'selected' : ''} onClick={() => setTab('reports')}>
          <Flag size={13} /> Reports ({reports.filter(r => r.status === 'open').length} open)
        </button>
      </div>

      {statusMsg && <p className="infoBanner">{statusMsg}</p>}

      {tab === 'overview' && overview && (
        <>
          <div className="adminStatGrid">
            <div className="adminStatCard">
              <small>Playback Starts</small>
              <strong>{overview.analytics.playbackStarts}</strong>
            </div>
            <div className="adminStatCard">
              <small>Completions</small>
              <strong>{overview.analytics.playbackCompletions}</strong>
            </div>
            <div className="adminStatCard">
              <small>Searches Logged</small>
              <strong>{overview.analytics.searches}</strong>
            </div>
            <div className="adminStatCard">
              <small>Open Reports</small>
              <strong>{overview.openReportsCount}</strong>
            </div>
          </div>

          {overview.configHealth && (
            <section className="detailSection">
              <div className="detailSectionHead">
                <div><p className="eyebrow">ENVIRONMENT CHECK</p><h2>Security &amp; Integration Status</h2></div>
              </div>
              <div className="archiveSourceMeta adminHealthGrid">
                <div className={overview.configHealth.adminPasscodeConfigured ? 'healthOk' : 'healthWarn'}>
                  <small>Admin Passcode</small>
                  <strong>{overview.configHealth.adminPasscodeConfigured ? (overview.configHealth.adminPasscodeLengthOk ? 'Configured (ok)' : 'Configured (short)') : 'Missing'}</strong>
                </div>
                <div className={overview.configHealth.adminEmailsConfigured ? 'healthOk' : 'healthWarn'}>
                  <small>Admin Emails Allowlist</small>
                  <strong>{overview.configHealth.adminEmailsConfigured ? `Configured (${overview.configHealth.adminEmailsCount} listed)` : 'Not restricted'}</strong>
                </div>
                <div className={overview.configHealth.adminSessionSecretConfigured ? 'healthOk' : 'healthWarn'}>
                  <small>Session Signing Secret</small>
                  <strong>{overview.configHealth.adminSessionSecretConfigured ? (overview.configHealth.adminSessionSecretStrong ? 'Configured (strong)' : 'Configured (< 32 chars)') : 'Missing'}</strong>
                </div>
                <div className={overview.configHealth.tmdbConfigured && overview.configHealth.bunnyStreamConfigured ? 'healthOk' : 'healthWarn'}>
                  <small>Catalog, Hosting &amp; Persistence</small>
                  <strong>
                    TMDB {overview.configHealth.tmdbConfigured ? 'OK' : 'Needs Key'} ·{' '}
                    Watchmode {overview.configHealth.watchmodeConfigured ? 'OK' : 'Optional'} ·{' '}
                    Bunny {overview.configHealth.bunnyStreamConfigured ? 'OK' : 'Needs Keys'} ·{' '}
                    Supabase {overview.configHealth.supabaseConfigured ? 'OK' : 'Needs Keys'} ·{' '}
                    Store {overview.configHealth.persistenceMode === 'supabase+disk' ? 'Supabase + Disk' : 'Disk'}
                  </strong>
                </div>
              </div>
            </section>
          )}

          <section className="detailSection">
            <div className="detailSectionHead">
              <div><p className="eyebrow">RECENT ACTIVITY</p><h2>Playback &amp; Catalog Events</h2></div>
            </div>
            {overview.analytics.recentEvents.length === 0 ? (
              <p className="muted">No activity recorded yet.</p>
            ) : (
              <div className="reviewList">
                {overview.analytics.recentEvents.map((ev, i) => (
                  <div className="reviewCard" key={i}>
                    <div className="reviewCardTop">
                      <b>{ev.type}</b>
                      <time>{new Date(ev.at).toLocaleTimeString()}</time>
                    </div>
                    <p>{ev.label || 'Catalog interaction'}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {tab === 'sources' && (
        <div className="adminSourcesWorkspace">
          {/* 1. Catalog Intelligence Overview */}
          <section className="detailSection" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            <div className="detailSectionHead">
              <div>
                <p className="eyebrow"><Activity size={13} /> STREAMING SOURCES INTELLIGENCE</p>
                <h2>Catalog Playback &amp; Verification Status</h2>
              </div>
              <button
                type="button"
                className="primary"
                disabled={auditRunning}
                onClick={runCatalogAudit}
              >
                <RefreshCw size={14} /> {auditRunning ? 'Auditing Live URLs…' : 'Run Live URL & Header Audit'}
              </button>
            </div>

            <div className="adminIntelligenceGrid">
              <div className="adminStatCard">
                <small>Total Catalog Movies</small>
                <strong>{intelligence.totalCatalogMovies}</strong>
                <span className="muted">{allCatalogFilms.length} archive/custom · {discoveredMovies.length} discovered</span>
              </div>
              <div className="adminStatCard">
                <small>Verified Direct Video</small>
                <strong>{intelligence.directPlayableCount}</strong>
                <span className="muted">MP4 · WebM · HLS in-site</span>
              </div>
              <div className="adminStatCard">
                <small>Authorized Embeds</small>
                <strong>{intelligence.embedPlayableCount}</strong>
                <span className="muted">Verified iframe-capable</span>
              </div>
              <div className="adminStatCard">
                <small>Needs Video Source</small>
                <strong>{intelligence.metadataOnlyCount}</strong>
                <span className="muted">Metadata-only (no fake Watch CTA)</span>
              </div>
              <div className="adminStatCard">
                <small>Incomplete / Unverified</small>
                <strong>{intelligence.catalogUnavailableCount}</strong>
                <span className="muted">Archival or blocked sources</span>
              </div>
              <div className="adminStatCard">
                <small>Failed Sources</small>
                <strong>{intelligence.failedSourcesCount}</strong>
                <span className="muted">{intelligence.urlPassedCount} URL passed · {intelligence.browserVerifiedCount} browser verified</span>
              </div>
              <div className="adminStatCard">
                <small>Video Hosting (Bunny)</small>
                <strong>{hostingStatus?.configured ? `${intelligence.readyAssets} Ready` : 'Needs Keys'}</strong>
                <span className="muted">
                  {hostingStatus?.configured
                    ? `${intelligence.processingAssets} processing · ${intelligence.failedAssets} failed`
                    : 'Set BUNNY_STREAM_* env vars'}
                </span>
              </div>
            </div>

            {auditSummary && <p className="infoBanner">{auditSummary}</p>}

            {previewFilm && (
              <section className="adminInlinePlayerPreview" aria-label="Admin Stream Browser Playback Test">
                <div className="detailTheaterHead">
                  <div>
                    <p className="eyebrow">REAL BROWSER PLAYBACK TEST</p>
                    <h2>Testing: {previewFilm.title} ({previewFilm.year})</h2>
                  </div>
                  <button type="button" className="secondary" onClick={() => setPreviewFilm(null)}>
                    Close Preview
                  </button>
                </div>
                <VideoPlayer
                  key={`admin-preview-${previewFilm.id}`}
                  film={previewFilm}
                  autoplayNext={false}
                  autoPlayOnStart={false}
                  onConsumeAutoResume={() => {}}
                  onProgress={() => {}}
                />
              </section>
            )}

            <h3 className="adminListTitle">
              Playable Sources Inside Aurora ({intelligence.playableCatalogEntries.length})
            </h3>
            <div className="auditResultList">
              {intelligence.playableCatalogEntries.map(entry => {
                const resolved = resolveFreeFilmSources(entry);
                const runtime = mergedRuntimeChecks[entry.id];
                const testProbe = testResults[entry.id];
                const tierLabel = resolved[0]?.kind === 'embed'
                  ? 'Authorized embeddable player'
                  : 'Verified direct playable video';
                const failureDetail = runtime?.browserPlaybackError || runtime?.urlCheckError || testProbe?.error;

                return (
                  <article className="auditRow" key={`audit-${entry.id}`}>
                    <div className="auditRowMain">
                      <strong>{entry.title} ({entry.year})</strong>
                      <span className="muted">
                        {entry.provider} · {formatRuntime(entry.runtimeSeconds)} · {resolved.map(r => r.kind.toUpperCase()).join(' → ')}
                      </span>
                      {failureDetail && (
                        <span className="adminFailureDetail">
                          <AlertTriangle size={12} /> {failureDetail}
                        </span>
                      )}
                      {testProbe && (
                        <span className="adminProbeDetail">
                          Last Test ({testProbe.checkedAt}): {testProbe.ok ? 'URL & Headers OK' : `Failed (${testProbe.statusCode || 'ERR'})`}
                          {testProbe.format ? ` · ${testProbe.format.toUpperCase()}` : ''}
                          {testProbe.contentType ? ` · ${testProbe.contentType}` : ''}
                          {typeof testProbe.rangeSupported === 'boolean' ? ` · Range: ${testProbe.rangeSupported ? 'Yes' : 'No'}` : ''}
                          {typeof testProbe.corsSupported === 'boolean' ? ` · CORS: ${testProbe.corsSupported ? 'Yes' : 'No'}` : ''}
                        </span>
                      )}
                    </div>
                    <div className="auditBadges">
                      <span className="auditPill ok">{tierLabel}</span>
                      <span className={`auditPill ${
                        runtime?.urlCheckOk === true
                          ? 'ok'
                          : runtime?.urlCheckOk === false
                            ? 'fail'
                            : 'muted'
                      }`}>
                        URL Check: {runtime?.urlCheckOk === true ? 'Passed' : runtime?.urlCheckOk === false ? 'Failed' : 'Pending'}
                      </span>
                      <span className={`auditPill ${
                        runtime?.browserPlaybackOk === true
                          ? 'ok'
                          : runtime?.browserPlaybackOk === false
                            ? 'fail'
                            : 'muted'
                      }`}>
                        Browser Playback: {runtime?.browserPlaybackOk === true ? 'Verified' : runtime?.browserPlaybackOk === false ? 'Failed' : 'Untested'}
                      </span>
                      <button
                        type="button"
                        className="secondary"
                        disabled={testingSourceId === entry.id}
                        onClick={() => testSourceStream(entry)}
                      >
                        <RefreshCw size={12} /> {testingSourceId === entry.id ? 'Testing…' : 'Test URL'}
                      </button>
                      <button
                        type="button"
                        className="primary"
                        onClick={() => setPreviewFilm(entry)}
                      >
                        <Play size={12} /> Test in Player
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <h3 className="adminListTitle spaced">
              Incomplete / Unverified Archival Records ({intelligence.incompleteCatalogEntries.length})
            </h3>
            <div className="auditResultList">
              {intelligence.incompleteCatalogEntries.map(entry => {
                const runtime = mergedRuntimeChecks[entry.id];
                const testProbe = testResults[entry.id];
                return (
                  <article className="auditRow" key={`inc-${entry.id}`}>
                    <div className="auditRowMain">
                      <strong>{entry.title} ({entry.year})</strong>
                      <span className="muted">
                        {entry.provider} · {entry.completeness} · {entry.sourceVerified ? 'Verified' : 'Unverified'} · {entry.rightsLabel}
                      </span>
                      {(runtime?.urlCheckError || runtime?.browserPlaybackError || testProbe?.error) && (
                        <span className="adminFailureDetail">
                          <AlertTriangle size={12} /> {runtime?.browserPlaybackError || runtime?.urlCheckError || testProbe?.error}
                        </span>
                      )}
                    </div>
                    <div className="auditBadges">
                      <span className="auditPill warn">Unavailable or incomplete source</span>
                      <button
                        type="button"
                        className="secondary"
                        disabled={testingSourceId === entry.id}
                        onClick={() => testSourceStream(entry)}
                      >
                        <RefreshCw size={12} /> {testingSourceId === entry.id ? 'Testing…' : 'Test URL'}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => {
                          resetSourceForm();
                          handleSelectExistingForSource(entry.id);
                          sourceFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                      >
                        <Plus size={12} /> Attach Replacement
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <h3 className="adminListTitle spaced">
              Metadata-Only Movies Needing Video Sources ({intelligence.moviesNeedingSources.length})
            </h3>
            {intelligence.moviesNeedingSources.length === 0 ? (
              <p className="muted">No unlinked catalog movies loaded yet (or TMDB catalog is offline).</p>
            ) : (
              <div className="adminNeedsGrid">
                {intelligence.moviesNeedingSources.slice(0, 24).map(movie => (
                  <article className="auditRow" key={`need-${movie.id}`}>
                    <div className="auditRowMain">
                      <strong>{movie.title || movie.name} ({(movie.release_date || '').slice(0, 4) || '—'})</strong>
                      <span className="muted">TMDB #{movie.id} · No playable video on Aurora</span>
                    </div>
                    <div className="auditBadges">
                      <span className="auditPill muted">No playable source</span>
                      <button type="button" className="secondary" onClick={() => prefillSourceForMovie(movie)}>
                        <Plus size={12} /> Add Stream
                      </button>
                      <button type="button" className="secondary" onClick={() => prefillUploadForMovie(movie)}>
                        <CloudUpload size={12} /> Upload HLS
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 2. Dedicated Video Hosting Comparison & Bunny Stream Upload Workflow */}
          <section className="detailSection">
            <div className="detailSectionHead">
              <div>
                <p className="eyebrow"><Server size={13} /> DEDICATED VIDEO HOSTING EVALUATION &amp; UPLOAD</p>
                <h2>Bunny Stream Video Hosting Workflow</h2>
              </div>
            </div>

            {hostingStatus?.comparison && (
              <div className="hostingComparisonGrid">
                {hostingStatus.comparison.map(provider => (
                  <article
                    className={`hostingCard ${provider.selected ? 'selected' : ''}`}
                    key={provider.id}
                  >
                    <div className="reviewCardTop">
                      <strong>{provider.name}</strong>
                      <span className={`auditPill ${provider.selected ? 'ok' : 'muted'}`}>
                        {provider.selected ? 'Selected for Aurora' : 'Alternative'}
                      </span>
                    </div>
                    <p><b>Storage:</b> {provider.storageCost}</p>
                    <p><b>Bandwidth:</b> {provider.bandwidthCost}</p>
                    <p><b>Transcoding:</b> {provider.transcodingCost}</p>
                    <p><b>HLS:</b> {provider.hlsSupport}</p>
                    <p><b>API:</b> {provider.apiIntegration}</p>
                    <p><b>Management:</b> {provider.management}</p>
                  </article>
                ))}
              </div>
            )}

            {hostingStatus && !hostingStatus.configured && (
              <div className="infoBanner" style={{ marginTop: 16 }}>
                <strong>Paid Hosting Account / API Keys Required:</strong>{' '}
                No paid Bunny Stream resources were provisioned automatically. To activate direct server-side video uploads and HLS transcoding, add these variables on the server and restart:
                {' '}<code>{hostingStatus.missingEnvVars.join(', ')}</code>.
              </div>
            )}

            <div className="adminSplit" style={{ marginTop: 20 }}>
              <form className="profileEditorCard" ref={uploadFormRef} onSubmit={handleHostedUpload}>
                <h2><CloudUpload size={16} /> Upload Authorized Video to Bunny Stream</h2>
                <p className="muted">
                  Uploads stream securely through Aurora&apos;s server-side API (no keys in browser) and link adaptive HLS playback directly to an existing movie without duplicating catalog entries.
                </p>

                <label className="authField">
                  <span>Link to Existing Aurora Movie (prevents duplicate cards)</span>
                  <select
                    className="sortSelect"
                    value={uploadLinkedSourceId}
                    onChange={e => handleSelectExistingForUpload(e.target.value)}
                  >
                    <option value="">Create standalone hosted entry (or select existing movie)…</option>
                    {allCatalogFilms.map(f => (
                      <option key={`up-${f.id}`} value={f.id}>
                        {f.title} ({f.year}){f.tmdbId ? ` · TMDB #${f.tmdbId}` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="adminRowTwo">
                  <label className="authField">
                    <span>Video Title</span>
                    <input
                      required
                      value={uploadTitle}
                      onChange={e => setUploadTitle(e.target.value)}
                      placeholder="e.g. Night of the Living Dead (4K Remaster)"
                    />
                  </label>
                  <label className="authField">
                    <span>TMDB Movie ID (optional)</span>
                    <input
                      type="number"
                      value={uploadTmdbId}
                      onChange={e => setUploadTmdbId(e.target.value)}
                      placeholder="10331"
                    />
                  </label>
                </div>

                <div className="adminRowTwo">
                  <label className="authField">
                    <span>Rights / License Label</span>
                    <input
                      required
                      value={uploadRightsLabel}
                      onChange={e => setUploadRightsLabel(e.target.value)}
                    />
                  </label>
                  <label className="authField">
                    <span>Rights Documentation URL</span>
                    <input
                      type="url"
                      required
                      value={uploadRightsUrl}
                      onChange={e => setUploadRightsUrl(e.target.value)}
                    />
                  </label>
                </div>

                <label className="authField">
                  <span>Video File (MP4, WebM, MOV)</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    onChange={e => setUploadFile(e.target.files?.[0] || null)}
                  />
                </label>

                <label className="toggleRow">
                  <input
                    type="checkbox"
                    checked={uploadRightsConfirmed}
                    onChange={e => setUploadRightsConfirmed(e.target.checked)}
                  />
                  <span>
                    I confirm Aurora is legally authorized (public domain, Creative Commons, or signed license) to host and stream this video. Unknown or unauthorized uploads are prohibited.
                  </span>
                </label>

                {uploadStepMsg && <p className="formMsg">{uploadStepMsg}</p>}

                <button
                  type="submit"
                  className="primary"
                  disabled={uploadBusy || !hostingStatus?.configured}
                  title={!hostingStatus?.configured ? 'Configure BUNNY_STREAM_* server env vars first' : undefined}
                >
                  <CloudUpload size={15} />{' '}
                  {uploadBusy
                    ? 'Uploading to Bunny Stream…'
                    : hostingStatus?.configured
                      ? 'Upload & Create HLS Asset'
                      : 'Configure Bunny Stream Keys to Enable Upload'}
                </button>
              </form>

              <div className="adminColumn">
                <h3 className="adminListTitle">Hosted Video Assets ({hostingStatus?.assets.length || 0})</h3>
                <div className="reviewList">
                  {(hostingStatus?.assets || []).map(asset => (
                    <article className="reviewCard" key={asset.id}>
                      <div className="reviewCardTop">
                        <b>{asset.title}</b>
                        <span className={`auditPill ${
                          asset.status === 'ready'
                            ? 'ok'
                            : asset.status === 'failed'
                              ? 'fail'
                              : 'warn'
                        }`}>
                          {asset.status} · {asset.encodeProgress}%
                        </span>
                      </div>
                      <div className="hostingProgressBar" aria-label={`Encoding ${asset.encodeProgress}%`}>
                        <span style={{ width: `${Math.max(4, Math.min(100, asset.encodeProgress))}%` }} />
                      </div>
                      <p className="adminSourceUrl">
                        GUID: {asset.videoGuid}
                        {asset.hlsUrl ? ` · HLS: ${asset.hlsUrl}` : ''}
                      </p>
                      {asset.errorMessage && <p className="formMsg">{asset.errorMessage}</p>}
                      <div className="historyCardActions" style={{ marginTop: 8 }}>
                        <select
                          className="sortSelect"
                          aria-label={`Select movie to link ${asset.title}`}
                          value={assetLinkTargets[asset.id] ?? asset.linkedSourceId ?? ''}
                          onChange={e => setAssetLinkTargets(prev => ({ ...prev, [asset.id]: e.target.value }))}
                        >
                          <option value="">Link to existing movie…</option>
                          {allCatalogFilms.map(f => (
                            <option key={`lnk-${asset.id}-${f.id}`} value={f.id}>
                              {f.title} ({f.year})
                            </option>
                          ))}
                        </select>
                        <button type="button" className="secondary" onClick={() => syncHostedAsset(asset.id)}>
                          <RefreshCw size={12} /> Sync Status
                        </button>
                        <button
                          type="button"
                          className="primary"
                          disabled={asset.status !== 'ready'}
                          title={asset.status !== 'ready' ? `Asset status is ${asset.status} (${asset.encodeProgress}%). Wait until ready before linking.` : 'Link ready HLS stream'}
                          onClick={() => linkHostedAsset(asset)}
                        >
                          <Link2 size={12} /> {asset.status === 'ready' ? 'Link HLS' : `Wait (${asset.status})`}
                        </button>
                        <button type="button" className="historyRemove" onClick={() => deleteHostedAsset(asset.id)}>
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </article>
                  ))}
                  {!(hostingStatus?.assets || []).length && (
                    <p className="muted">No hosted Bunny Stream video assets recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 3. Direct & Embed Source Management */}
          <section className="detailSection">
            <div className="detailSectionHead">
              <div>
                <p className="eyebrow">CATALOG SOURCE REGISTRY</p>
                <h2>Attach, Edit &amp; Manage Authorized Streaming Sources</h2>
              </div>
            </div>

            <div className="adminSplit">
              <form className="profileEditorCard" ref={sourceFormRef} onSubmit={addSource}>
                <h2>
                  {editingSourceId ? <><Edit3 size={16} /> Edit Streaming Source</> : <><Plus size={16} /> Add or Attach Verified Stream Source</>}
                </h2>
                <p className="muted">
                  Only HTTPS URLs from allowlisted hosts (archive.org, tile.loc.gov, test-streams.mux.dev, download.blender.org, upload.wikimedia.org, *.b-cdn.net, iframe.mediadelivery.net) are permitted. Directory pages like TMDB or Watchmode are blocked.
                </p>

                {!editingSourceId && (
                  <label className="authField">
                    <span>Attach to Existing Movie (optional — prevents duplicate entries)</span>
                    <select
                      className="sortSelect"
                      value={srcLinkedId}
                      onChange={e => handleSelectExistingForSource(e.target.value)}
                    >
                      <option value="">New standalone catalog entry…</option>
                      {allCatalogFilms.map(f => (
                        <option key={`src-${f.id}`} value={f.id}>
                          {f.title} ({f.year}){f.tmdbId ? ` · TMDB #${f.tmdbId}` : ''}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="authField"><span>Title</span><input required value={srcTitle} onChange={e => setSrcTitle(e.target.value)} placeholder="e.g. Nosferatu" /></label>
                <div className="adminRowTwo">
                  <label className="authField"><span>Year</span><input type="number" required value={srcYear} onChange={e => setSrcYear(e.target.value)} /></label>
                  <label className="authField"><span>Runtime (seconds)</span><input type="number" required value={srcRuntime} onChange={e => setSrcRuntime(e.target.value)} /></label>
                </div>
                <div className="adminRowTwo">
                  <label className="authField"><span>TMDB Movie ID (optional)</span><input type="number" value={srcTmdbId} onChange={e => setSrcTmdbId(e.target.value)} placeholder="653" /></label>
                  <label className="authField"><span>Provider</span><input required value={srcProvider} onChange={e => setSrcProvider(e.target.value)} /></label>
                </div>
                <div className="adminRowTwo">
                  <label className="authField">
                    <span>Stream Format</span>
                    <select className="sortSelect" value={srcPlayerType} onChange={e => setSrcPlayerType(e.target.value as 'mp4' | 'hls' | 'embed')}>
                      <option value="mp4">MP4 / WebM (Direct Video)</option>
                      <option value="hls">HLS (.m3u8 Adaptive)</option>
                      <option value="embed">Authorized Embed (iframe)</option>
                    </select>
                  </label>
                  <label className="authField">
                    <span>Category</span>
                    <select className="sortSelect" value={srcContentType} onChange={e => setSrcContentType(e.target.value as 'feature' | 'short')}>
                      <option value="feature">Full Feature</option>
                      <option value="short">Short Film</option>
                    </select>
                  </label>
                </div>
                <div className="adminRowTwo">
                  <label className="authField">
                    <span>Completeness</span>
                    <select className="sortSelect" value={srcCompleteness} onChange={e => setSrcCompleteness(e.target.value as 'complete' | 'incomplete')}>
                      <option value="complete">Complete Copy</option>
                      <option value="incomplete">Incomplete Copy (Cat D)</option>
                    </select>
                  </label>
                  <label className="toggleRow" style={{ alignSelf: 'end', paddingBottom: 8 }}>
                    <input
                      type="checkbox"
                      checked={srcSourceVerified}
                      onChange={e => setSrcSourceVerified(e.target.checked)}
                    />
                    <span>Source Verified &amp; Playable</span>
                  </label>
                </div>
                <label className="authField">
                  <span>{srcPlayerType === 'embed' ? 'Authorized Embed URL (HTTPS)' : 'Video URL (HTTPS MP4 / WebM / HLS .m3u8)'}</span>
                  <input type="url" required value={srcVideoUrl} onChange={e => setSrcVideoUrl(e.target.value)} placeholder="https://archive.org/download/..." />
                </label>
                <label className="authField"><span>Fallback Mirror URLs (comma-separated, optional)</span><input value={srcFallbackUrl} onChange={e => setSrcFallbackUrl(e.target.value)} placeholder="https://archive.org/download/..._512kb.mp4" /></label>
                <label className="authField"><span>Source Record URL</span><input type="url" required value={srcItemUrl} onChange={e => setSrcItemUrl(e.target.value)} placeholder="https://archive.org/details/..." /></label>
                <label className="authField"><span>License / Rights URL</span><input type="url" required value={srcRightsUrl} onChange={e => setSrcRightsUrl(e.target.value)} /></label>
                <label className="authField"><span>External Subtitle URL (.vtt/.srt, optional)</span><input type="url" value={srcSubtitleUrl} onChange={e => setSrcSubtitleUrl(e.target.value)} placeholder="https://archive.org/download/.../subs.srt" /></label>
                <label className="authField"><span>Description</span><input value={srcDesc} onChange={e => setSrcDesc(e.target.value)} placeholder="Short synopsis and provenance" /></label>
                <div className="historyCardActions">
                  <button type="submit" className="primary">
                    {editingSourceId ? 'Update Streaming Source' : 'Save Verified Source'}
                  </button>
                  {editingSourceId && (
                    <button type="button" className="secondary" onClick={resetSourceForm}>
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="adminColumn">
                <h3 className="adminListTitle">Custom &amp; Linked Sources ({customSources.length})</h3>
                <div className="reviewList">
                  {customSources.map(src => {
                    const testProbe = testResults[src.id];
                    const runtime = mergedRuntimeChecks[src.id];
                    return (
                      <article className="reviewCard" key={src.id}>
                        <div className="reviewCardTop">
                          <b>{src.title} ({src.year})</b>
                          <span>
                            {src.active ? 'Active' : 'Disabled'} · {(src.playerType || 'mp4').toUpperCase()}
                            {src.sourceVerified === false || src.completeness === 'incomplete' ? ' · Unverified/Incomplete' : ''}
                          </span>
                        </div>
                        <p className="adminSourceUrl">
                          {src.provider}
                          {src.linkedSourceId ? ` · Linked to ${src.linkedSourceId}` : ''}
                          {src.tmdbId ? ` · TMDB #${src.tmdbId}` : ''}
                          {' · '}{src.videoUrl}
                        </p>
                        {(runtime?.browserPlaybackError || runtime?.urlCheckError || testProbe?.error) && (
                          <p className="adminFailureDetail">
                            <AlertTriangle size={12} /> {runtime?.browserPlaybackError || runtime?.urlCheckError || testProbe?.error}
                          </p>
                        )}
                        <div className="historyCardActions">
                          <button type="button" className="secondary" onClick={() => startEditingCustomSource(src)}>
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="secondary"
                            disabled={testingSourceId === src.id}
                            onClick={() => testSourceStream({
                              ...src,
                              availableQualities: [src.playerType || 'MP4'],
                              excerpts: []
                            } as FreeFilm)}
                          >
                            <RefreshCw size={13} /> {testingSourceId === src.id ? 'Testing…' : 'Test URL'}
                          </button>
                          <button type="button" className="secondary" onClick={() => toggleCustomSource(src.id, src.active)}>
                            {src.active ? 'Disable' : 'Enable'}
                          </button>
                          <button type="button" className="historyRemove" onClick={() => deleteCustomSource(src.id)}>
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </article>
                    );
                  })}
                  {!customSources.length && <p className="muted">No custom or linked sources added yet.</p>}
                </div>

                <h3 className="adminListTitle spaced">Built-in Catalog Sources ({builtinSources.length})</h3>
                <div className="reviewList">
                  {builtinSources.map(src => {
                    const disabled = overview?.featuredConfig?.disabledSourceIds?.includes(src.id);
                    const runtime = mergedRuntimeChecks[src.id];
                    return (
                      <article className="reviewCard" key={src.id}>
                        <div className="reviewCardTop">
                          <b>{src.title} ({src.year})</b>
                          <span>{disabled ? 'Hidden' : src.sourceVerified ? 'Verified' : 'Unverified'}</span>
                        </div>
                        <p>
                          {src.provider} · {src.contentType}
                          {runtime?.urlCheckOk === true ? ' · URL Passed' : runtime?.urlCheckOk === false ? ' · URL Failed' : ''}
                        </p>
                        <button className="secondary" onClick={() => toggleBuiltinDisabled(src.id)}>
                          {disabled ? 'Restore to Catalog' : 'Hide from Catalog'}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'featured' && (
        <form className="profileEditorCard" onSubmit={saveFeatured}>
          <h2>Featured Hero &amp; Shelf Configuration</h2>
          <label className="authField">
            <span>Curated Free Movies Shelf Title</span>
            <input value={shelfTitleInput} onChange={e => setShelfTitleInput(e.target.value)} />
          </label>
          <label className="authField">
            <span>Prioritized Hero TMDB IDs (comma-separated, optional)</span>
            <input value={heroIdsInput} onChange={e => setHeroIdsInput(e.target.value)} placeholder="10331, 3085, 15856" />
          </label>
          <button type="submit" className="primary">Save Featured Configuration</button>
        </form>
      )}

      {tab === 'reports' && (
        <div className="reviewList">
          {reports.map(r => (
            <article className="reviewCard" key={r.id}>
              <div className="reviewCardTop">
                <b>{r.targetType.toUpperCase()} · {r.targetId}</b>
                <span>{r.status}</span>
              </div>
              <p>{r.reason}</p>
              <time>Reported by {r.reporter} · {new Date(r.createdAt).toLocaleString()}</time>
              {r.status === 'open' && (
                <div className="historyCardActions" style={{ marginTop: 10 }}>
                  <button className="primary" onClick={() => updateReportStatus(r.id, 'resolved')}>
                    <CheckCircle size={13} /> Resolve
                  </button>
                  <button className="secondary" onClick={() => updateReportStatus(r.id, 'dismissed')}>
                    <XCircle size={13} /> Dismiss
                  </button>
                </div>
              )}
            </article>
          ))}
          {!reports.length && <p className="muted">No content or review reports submitted yet.</p>}
        </div>
      )}
    </main>
  );
}
