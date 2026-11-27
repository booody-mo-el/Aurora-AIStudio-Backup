import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Captions,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Upload,
  Volume2,
  VolumeX
} from 'lucide-react';
import type { FreeFilm, ResolvedPlaybackSource, SourceProbe } from '../types';
import {
  detectStreamFormatLabel,
  formatBytes,
  formatRuntime,
  getLastSuccessfulSource,
  isHttpUrl,
  resolveFreeFilmSources,
  saveLastSuccessfulSource
} from '../catalog';

type VideoPlayerProps = {
  film: FreeFilm;
  nextFilm?: FreeFilm;
  autoplayNext: boolean;
  autoPlayOnStart?: boolean;
  savedProgressSeconds?: number;
  savedCompleted?: boolean;
  autoResumeSeconds?: number | null;
  initialPlaybackRate?: number;
  initialSubtitleLang?: string;
  onPreferencesChange?: (prefs: { preferred_playback_speed?: number; preferred_subtitle_lang?: string }) => void;
  onConsumeAutoResume: () => void;
  onProgress: (currentTime: number, duration: number, forceSync?: boolean) => void;
  onPlayNext?: (nextId: string) => void;
  onClose?: () => void;
};

type AudioOption = { index: number; label: string };
type HlsQualityOption = { index: number; label: string };

const MAX_TRANSIENT_RETRIES = 2;
const STALL_TIMEOUT_MS = 11000;

function convertClientSrtToVtt(raw: string): string {
  const clean = raw.replace(/^\uFEFF/, '').trim();
  if (clean.startsWith('WEBVTT')) return clean;
  const normalized = clean
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/<\/?font[^>]*>/gi, '')
    .replace(/(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})/g, (_m, hh, mm, ss, ms) => {
      return `${String(hh).padStart(2, '0')}:${mm}:${ss}.${String(ms).padEnd(3, '0')}`;
    });
  return `WEBVTT\n\n${normalized}`;
}

export default function VideoPlayer({
  film,
  nextFilm,
  autoplayNext,
  autoPlayOnStart = false,
  savedProgressSeconds = 0,
  savedCompleted = false,
  autoResumeSeconds = null,
  initialPlaybackRate = 1,
  initialSubtitleLang = 'off',
  onPreferencesChange,
  onConsumeAutoResume,
  onProgress,
  onPlayNext,
  onClose
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const subUploadRef = useRef<HTMLInputElement | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const stallTimerRef = useRef<number | null>(null);
  const lastProgressAtRef = useRef<number>(Date.now());
  const hlsStallRecoveriesRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);

  const [playerStatus, setPlayerStatus] = useState<'loading' | 'ready' | 'error' | 'unavailable' | 'iframe'>('loading');
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);
  const [browserVerifiedInSession, setBrowserVerifiedInSession] = useState<boolean>(false);
  const [statusDetail, setStatusDetail] = useState<string>('');
  const [durationStatus, setDurationStatus] = useState<'pending' | 'matched' | 'mismatch' | 'unknown'>('pending');
  const [measuredDuration, setMeasuredDuration] = useState<number>(0);
  const [sourceProbe, setSourceProbe] = useState<SourceProbe>({ status: 'idle' });
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(initialPlaybackRate || 1);
  const [activeClip, setActiveClip] = useState(0);

  // Quality, multi-source retry & failover state
  const [selectedQualityUrl, setSelectedQualityUrl] = useState<string>('');
  const [fallbackIndex, setFallbackIndex] = useState<number>(0);
  const [transientRetryCount, setTransientRetryCount] = useState<number>(0);
  const [retryNonce, setRetryNonce] = useState<number>(0);
  const [hlsLevels, setHlsLevels] = useState<HlsQualityOption[]>([]);
  const [selectedHlsLevel, setSelectedHlsLevel] = useState<number>(-1);

  // Subtitles & audio tracks
  const [localSubTrack, setLocalSubTrack] = useState<{ label: string; url: string } | null>(null);
  const [activeSubtitle, setActiveSubtitle] = useState<string>(initialSubtitleLang || 'off');
  const [subtitleError, setSubtitleError] = useState<string>('');
  const [audioTracks, setAudioTracks] = useState<AudioOption[]>([]);
  const [activeAudioTrack, setActiveAudioTrack] = useState<number>(0);

  const [resumePromptSeconds, setResumePromptSeconds] = useState<number | null>(null);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);
  const pendingQualitySeekRef = useRef<number | null>(null);
  const pendingShouldPlayRef = useRef<boolean>(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
      if (stallTimerRef.current) window.clearInterval(stallTimerRef.current);
    };
  }, []);

  const [embedLoaded, setEmbedLoaded] = useState(false);

  // Unified playback source resolution: 1. MP4 -> 2. WebM -> 3. HLS -> 4. Authorized Embed
  const resolvedSources = useMemo<ResolvedPlaybackSource[]>(() => resolveFreeFilmSources(film), [film]);

  const directSources = useMemo(
    () => resolvedSources.filter(s => s.kind !== 'embed'),
    [resolvedSources]
  );

  const validFilmUrls = useMemo(() => {
    const set = new Set<string>();
    for (const src of resolvedSources) set.add(src.url);
    return set;
  }, [resolvedSources]);

  const validDirectUrls = useMemo(() => {
    const set = new Set<string>();
    for (const src of directSources) set.add(src.url);
    return set;
  }, [directSources]);

  const effectiveSelectedQuality = selectedQualityUrl && validFilmUrls.has(selectedQualityUrl)
    ? selectedQualityUrl
    : (getLastSuccessfulSource(film.id, validDirectUrls) || resolvedSources[0]?.url || '');

  // Build ordered deduplicated playback candidate list honoring selected/remembered direct source first,
  // then unified priority (MP4 -> WebM -> HLS), then Authorized Embed last as tier-4 fallback
  const candidateSources = useMemo<ResolvedPlaybackSource[]>(() => {
    if (!resolvedSources.length) return [];
    const byUrl = new Map<string, ResolvedPlaybackSource>();
    for (const s of resolvedSources) byUrl.set(s.url, s);

    const rememberedUrl = getLastSuccessfulSource(film.id, validDirectUrls);
    const ordered: ResolvedPlaybackSource[] = [];
    const seen = new Set<string>();

    const pushUrl = (url: string) => {
      const match = byUrl.get(url);
      if (match && !seen.has(match.url)) {
        seen.add(match.url);
        ordered.push(match);
      }
    };

    if (effectiveSelectedQuality) pushUrl(effectiveSelectedQuality);
    if (rememberedUrl) pushUrl(rememberedUrl);
    for (const s of resolvedSources) {
      if (!seen.has(s.url)) {
        seen.add(s.url);
        ordered.push(s);
      }
    }
    return ordered;
  }, [film.id, resolvedSources, validDirectUrls, effectiveSelectedQuality]);

  const safeFallbackIndex = fallbackIndex < candidateSources.length ? fallbackIndex : 0;
  const activeSource = candidateSources[safeFallbackIndex];
  const activeMediaUrl = activeSource?.url || '';
  const isEmbedActive = activeSource?.kind === 'embed';
  const activeFormatLabel = isEmbedActive
    ? 'EMBED'
    : activeSource
      ? (activeSource.kind.toUpperCase() as 'MP4' | 'WEBM' | 'HLS' | 'EMBED')
      : detectStreamFormatLabel(activeMediaUrl, film.playerType);
  const isHlsStream = activeFormatLabel === 'HLS';
  const usingFallbackSource = safeFallbackIndex > 0;
  const embedSourceCandidate = useMemo(() => resolvedSources.find(s => s.kind === 'embed'), [resolvedSources]);
  const reportedPlaybackRef = useRef<Set<string>>(new Set());

  function reportSourceStatus(eventKind: 'url-check' | 'browser-playback', url: string, ok: boolean, error?: string) {
    if (!url) return;
    const key = `${eventKind}:${film.id}:${url}:${ok ? 'ok' : 'err'}`;
    if (reportedPlaybackRef.current.has(key)) return;
    reportedPlaybackRef.current.add(key);
    fetch('/api/analytics/playback-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceId: film.id,
        url,
        event: eventKind,
        ok,
        format: activeFormatLabel.toLowerCase(),
        error
      })
    }).catch(() => {});
  }

  function attemptPlay(video: HTMLVideoElement) {
    video.play()
      .then(() => {
        if (mountedRef.current) setAutoplayBlocked(false);
      })
      .catch((err: unknown) => {
        if (!mountedRef.current) return;
        const name = (err as { name?: string })?.name || '';
        if (name === 'NotAllowedError') {
          setAutoplayBlocked(true);
          setIsPlaying(false);
          setStatusDetail('Browser paused autoplay with audio — press Play to start.');
        }
      });
  }

  function tryNextSource() {
    if (candidateSources.length <= 1) return;
    clearScheduledRetries();
    const nextIdx = (safeFallbackIndex + 1) % candidateSources.length;
    const nextSrc = candidateSources[nextIdx];
    const video = videoRef.current;
    if (video && Number.isFinite(video.currentTime) && video.currentTime > 1) {
      pendingQualitySeekRef.current = video.currentTime;
      pendingShouldPlayRef.current = !video.paused || isPlaying;
    }
    setTransientRetryCount(0);
    setEmbedLoaded(false);
    setAutoplayBlocked(false);
    setBrowserVerifiedInSession(false);
    hlsStallRecoveriesRef.current = 0;
    setStatusDetail(`Switching to ${nextSrc.label} (${nextSrc.kind.toUpperCase()})…`);
    setPlayerStatus(nextSrc.kind === 'embed' ? 'iframe' : 'loading');
    setIsBuffering(false);
    setFallbackIndex(nextIdx);
  }

  function clearScheduledRetries() {
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }

  // Reset cleanly when film changes
  useEffect(() => {
    clearScheduledRetries();
    const remembered = getLastSuccessfulSource(film.id, validDirectUrls);
    const initialUrl = remembered || resolvedSources[0]?.url || '';
    setSelectedQualityUrl(initialUrl);
    setFallbackIndex(0);
    setTransientRetryCount(0);
    setRetryNonce(0);
    setIsBuffering(false);
    setAutoplayBlocked(false);
    setBrowserVerifiedInSession(false);
    hlsStallRecoveriesRef.current = 0;
    setEmbedLoaded(false);
    setStatusDetail('');
    setHlsLevels([]);
    setSelectedHlsLevel(-1);
    setAudioTracks([]);
    setActiveAudioTrack(0);
    setSubtitleError('');
    const matchedPrefSub =
      initialSubtitleLang && initialSubtitleLang !== 'off'
        ? film.subtitles?.find(
            s =>
              s.lang.toLowerCase() === initialSubtitleLang.toLowerCase() ||
              s.label.toLowerCase() === initialSubtitleLang.toLowerCase()
          )?.label || 'off'
        : 'off';
    setActiveSubtitle(matchedPrefSub);
    setLocalSubTrack(prev => {
      if (prev?.url.startsWith('blob:')) URL.revokeObjectURL(prev.url);
      return null;
    });
    setNextCountdown(null);
    setActiveClip(0);
    setMeasuredDuration(0);
    setCurrentTime(0);
    setIsPlaying(false);
    lastProgressAtRef.current = Date.now();
    pendingQualitySeekRef.current = null;
    pendingShouldPlayRef.current = Boolean(autoPlayOnStart);
    setDurationStatus(resolvedSources[0]?.kind === 'embed' ? 'unknown' : 'pending');

    if (autoResumeSeconds === null && savedProgressSeconds >= 5 && !savedCompleted) {
      setResumePromptSeconds(savedProgressSeconds);
    } else {
      setResumePromptSeconds(null);
    }
  }, [film.id]);

  // Revoke local subtitle blob URL on unmount
  useEffect(() => {
    return () => {
      if (localSubTrack?.url.startsWith('blob:')) {
        URL.revokeObjectURL(localSubTrack.url);
      }
    };
  }, [localSubTrack]);

  // Verify active stream or authorized embed target via backend header & container probe
  useEffect(() => {
    if (!isHttpUrl(activeMediaUrl)) {
      setPlayerStatus('unavailable');
      setSourceProbe({ status: 'failed', error: 'No verified playable stream or authorized embed is listed.' });
      return;
    }

    if (isEmbedActive) {
      setEmbedLoaded(false);
      setPlayerStatus('iframe');
      setDurationStatus('unknown');
      setSourceProbe({ status: 'checking' });
      let cancelled = false;
      fetch(`/api/free-films/verify?type=embed&url=${encodeURIComponent(activeMediaUrl)}`)
        .then(r => r.json())
        .then(data => {
          if (cancelled || !mountedRef.current) return;
          setSourceProbe({
            status: data.ok ? 'verified' : 'failed',
            format: 'unknown',
            contentType: data.contentType,
            error: data.error
          });
          reportSourceStatus('url-check', activeMediaUrl, Boolean(data.ok), data.error);
          if (!data.ok) {
            advanceToFallbackOrError(data.error || 'Embedded player blocked or unavailable', false);
          }
        })
        .catch(() => {
          if (!cancelled && mountedRef.current) setSourceProbe({ status: 'idle' });
        });
      return () => { cancelled = true; };
    }

    setSourceProbe({ status: 'checking' });
    let cancelled = false;
    fetch(`/api/free-films/verify?url=${encodeURIComponent(activeMediaUrl)}`)
      .then(r => r.json())
      .then(data => {
        if (cancelled || !mountedRef.current) return;
        setSourceProbe({
          status: data.ok ? 'verified' : 'failed',
          format: data.format,
          contentType: data.contentType,
          contentLength: data.contentLength,
          acceptRanges: data.acceptRanges,
          rangeSupported: Boolean(data.rangeSupported),
          corsSupported: typeof data.corsSupported === 'boolean' ? data.corsSupported : undefined,
          signature: data.signature,
          moovPosition: data.moovPosition,
          codecs: Array.isArray(data.codecs) ? data.codecs : undefined,
          browserCompatible: data.browserCompatible,
          hlsVerified: data.hlsVerified,
          error: data.error
        });
        reportSourceStatus('url-check', activeMediaUrl, Boolean(data.ok), data.error);
        if (!data.ok) {
          advanceToFallbackOrError(data.error || 'Stream verification failed', false);
        }
      })
      .catch(() => {
        if (!cancelled && mountedRef.current) setSourceProbe({ status: 'idle' });
      });

    return () => { cancelled = true; };
  }, [film.id, activeMediaUrl, isEmbedActive, retryNonce]);

  // Guard against hung streams or blocked iframe embeds
  useEffect(() => {
    if (isEmbedActive && playerStatus === 'iframe' && !embedLoaded && isHttpUrl(activeMediaUrl)) {
      const timer = window.setTimeout(() => {
        if (!mountedRef.current || embedLoaded) return;
        advanceToFallbackOrError('Embedded player did not respond (frame blocked or timed out)', false);
      }, 12000);
      return () => window.clearTimeout(timer);
    }

    if (playerStatus !== 'loading' || isEmbedActive || !isHttpUrl(activeMediaUrl)) return;
    const timeoutMs = film.moovPosition === 'end' ? 18000 : 14000;
    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      if (video && video.readyState >= 1) {
        setPlayerStatus('ready');
        setIsBuffering(false);
        return;
      }
      advanceToFallbackOrError('Stream timed out before metadata loaded', true);
    }, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [playerStatus, film.id, film.moovPosition, activeMediaUrl, isEmbedActive, embedLoaded, safeFallbackIndex, candidateSources.length, retryNonce]);

  // Mid-playback stall watchdog when user expects playback to advance
  useEffect(() => {
    if (isEmbedActive || playerStatus !== 'ready') return;
    if (stallTimerRef.current) window.clearInterval(stallTimerRef.current);
    stallTimerRef.current = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.paused || video.ended || video.readyState >= 3) return;
      if (Date.now() - lastProgressAtRef.current > STALL_TIMEOUT_MS) {
        lastProgressAtRef.current = Date.now();
        if (hlsRef.current && hlsStallRecoveriesRef.current < 2) {
          hlsStallRecoveriesRef.current += 1;
          setStatusDetail(`Playback stalled — refreshing HLS buffer (${hlsStallRecoveriesRef.current}/2)…`);
          hlsRef.current.startLoad();
        } else {
          advanceToFallbackOrError('Playback stalled for more than 11 seconds', true);
        }
      }
    }, 3000);
    return () => {
      if (stallTimerRef.current) {
        window.clearInterval(stallTimerRef.current);
        stallTimerRef.current = null;
      }
    };
  }, [film.id, isEmbedActive, playerStatus, safeFallbackIndex, candidateSources.length, transientRetryCount]);

  function advanceToFallbackOrError(reason: string, allowTransientRetry = true) {
    clearScheduledRetries();
    const video = videoRef.current;
    if (video && Number.isFinite(video.currentTime) && video.currentTime > 1) {
      pendingQualitySeekRef.current = video.currentTime;
      pendingShouldPlayRef.current = !video.paused || isPlaying;
    }

    if (!isEmbedActive && allowTransientRetry && transientRetryCount < MAX_TRANSIENT_RETRIES) {
      const nextAttempt = transientRetryCount + 1;
      setTransientRetryCount(nextAttempt);
      setPlayerStatus('loading');
      setIsBuffering(false);
      setStatusDetail(`Retrying stream (${nextAttempt}/${MAX_TRANSIENT_RETRIES}) after: ${reason}`);
      retryTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setRetryNonce(n => n + 1);
      }, 950 * nextAttempt);
      return;
    }

    if (safeFallbackIndex + 1 < candidateSources.length) {
      const nextSrc = candidateSources[safeFallbackIndex + 1];
      setTransientRetryCount(0);
      setEmbedLoaded(false);
      setAutoplayBlocked(false);
      setBrowserVerifiedInSession(false);
      hlsStallRecoveriesRef.current = 0;
      setStatusDetail(`Source failed (${reason}). Switching to ${nextSrc.kind.toUpperCase()} (${safeFallbackIndex + 2}/${candidateSources.length})…`);
      setPlayerStatus(nextSrc.kind === 'embed' ? 'iframe' : 'loading');
      setIsBuffering(false);
      setFallbackIndex(safeFallbackIndex + 1);
      return;
    }

    reportSourceStatus('browser-playback', activeMediaUrl, false, reason);
    setStatusDetail(reason);
    setIsBuffering(false);
    setAutoplayBlocked(false);
    setPlayerStatus('error');
    setIsPlaying(false);
  }

  // Attach HLS (hls.js or Safari native) or direct MP4/WebM source & cleanup strictly
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isEmbedActive || !isHttpUrl(activeMediaUrl)) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setPlayerStatus('loading');
    setHlsLevels([]);
    setSelectedHlsLevel(-1);
    setAutoplayBlocked(false);
    setBrowserVerifiedInSession(false);
    hlsStallRecoveriesRef.current = 0;
    lastProgressAtRef.current = Date.now();

    if (activeFormatLabel === 'WEBM' && !video.canPlayType('video/webm')) {
      advanceToFallbackOrError('WebM playback is not supported in this browser', false);
      return;
    }

    if (isHlsStream) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 60,
          maxBufferLength: 30,
          manifestLoadingMaxRetry: 2,
          fragLoadingMaxRetry: 3
        });
        hlsRef.current = hls;
        let networkRecoveries = 0;
        let mediaRecoveries = 0;

        hls.loadSource(activeMediaUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
          if (!mountedRef.current) return;
          setStatusDetail('');
          saveLastSuccessfulSource(film.id, activeMediaUrl);
          if (data.levels && data.levels.length > 1) {
            const sorted = data.levels
              .map((lvl, idx) => ({
                index: idx,
                height: lvl.height || 0,
                bitrate: lvl.bitrate || 0,
                label: lvl.height ? `${lvl.height}p` : `${Math.round(lvl.bitrate / 1000)} kbps`
              }))
              .sort((a, b) => b.height - a.height || b.bitrate - a.bitrate)
              .map(({ index, label }) => ({ index, label }));
            setHlsLevels(sorted);
          }
          if (hls.audioTracks && hls.audioTracks.length > 1) {
            setAudioTracks(hls.audioTracks.map((t, idx) => ({
              index: idx,
              label: t.name || t.lang || `Audio ${idx + 1}`
            })));
            setActiveAudioTrack(hls.audioTrack);
          }
        });

        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (!data.fatal || !mountedRef.current) return;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRecoveries < 1) {
            networkRecoveries += 1;
            setStatusDetail('Network interruption — reconnecting HLS stream…');
            hls.startLoad();
            return;
          }
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRecoveries < 1) {
            mediaRecoveries += 1;
            setStatusDetail('Recovering HLS media decoder…');
            hls.recoverMediaError();
            return;
          }
          const detailMsg = data.response?.code === 0
            ? 'HLS stream blocked by CORS or unreachable network'
            : `HLS ${data.details || 'stream error'}`;
          hls.destroy();
          hlsRef.current = null;
          advanceToFallbackOrError(detailMsg, false);
        });

        return () => {
          hls.destroy();
          hlsRef.current = null;
          video.pause();
          video.removeAttribute('src');
          video.load();
        };
      }

      if (video.canPlayType('application/vnd.apple.mpegurl') || video.canPlayType('audio/mpegurl')) {
        video.src = activeMediaUrl;
        video.load();
        return () => {
          video.pause();
          video.removeAttribute('src');
          video.load();
        };
      }

      advanceToFallbackOrError('HLS playback is not supported in this browser', false);
      return;
    }

    video.src = activeMediaUrl;
    video.load();

    return () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [film.id, activeMediaUrl, isHlsStream, activeFormatLabel, retryNonce]);

  // Sync HTML5 textTracks mode cleanly with activeSubtitle selection
  function syncTextTracks(targetSub: string) {
    const video = videoRef.current;
    if (!video) return;
    const tracks = video.textTracks;
    for (let i = 0; i < tracks.length; i++) {
      const t = tracks[i];
      const key = t.label || t.language || String(i);
      t.mode = targetSub !== 'off' && key === targetSub ? 'showing' : 'hidden';
    }
  }

  useEffect(() => {
    syncTextTracks(activeSubtitle);
    const tracks = videoRef.current?.textTracks;
    if (!tracks) return;
    const onAddTrack = () => syncTextTracks(activeSubtitle);
    tracks.addEventListener('addtrack', onAddTrack);
    return () => tracks.removeEventListener('addtrack', onAddTrack);
  }, [activeSubtitle, localSubTrack, film.id]);

  // Flush watch progress when tab becomes hidden or closes
  const progressCbRef = useRef(onProgress);
  progressCbRef.current = onProgress;
  const latestPlaybackRef = useRef<{ currentTime: number; duration: number }>({ currentTime: 0, duration: 0 });

  useEffect(() => {
    latestPlaybackRef.current = { currentTime: 0, duration: 0 };
    const flush = () => {
      if (isEmbedActive) return;
      const video = videoRef.current;
      const ct = video && Number.isFinite(video.currentTime) ? video.currentTime : latestPlaybackRef.current.currentTime;
      const dur = video && Number.isFinite(video.duration) && video.duration > 0 ? video.duration : latestPlaybackRef.current.duration;
      if (ct >= 3 && Number.isFinite(dur) && dur > 0) {
        progressCbRef.current(ct, dur, true);
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      flush();
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [film.id, isEmbedActive]);

  // Countdown for autoplay next item when film finishes
  useEffect(() => {
    if (nextCountdown === null || !nextFilm || !onPlayNext) return;
    if (nextCountdown <= 0) {
      setNextCountdown(null);
      onPlayNext(nextFilm.id);
      return;
    }
    const timer = window.setTimeout(() => setNextCountdown(c => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(timer);
  }, [nextCountdown, nextFilm, onPlayNext]);

  const subtitleOptions = useMemo(() => {
    const list: { key: string; label: string; src: string; lang: string }[] = [];
    if (film.subtitles) {
      for (const s of film.subtitles) {
        if (isHttpUrl(s.url)) {
          list.push({
            key: s.label,
            label: s.label,
            src: `/api/subtitles?url=${encodeURIComponent(s.url)}`,
            lang: s.lang
          });
        }
      }
    }
    if (localSubTrack) {
      list.push({
        key: localSubTrack.label,
        label: localSubTrack.label,
        src: localSubTrack.url,
        lang: 'en'
      });
    }
    return list;
  }, [film.subtitles, localSubTrack]);

  // Keyboard shortcuts while player is mounted
  const keyStateRef = useRef({ volume, subtitleOptions, runtimeSeconds: film.runtimeSeconds });
  keyStateRef.current = { volume, subtitleOptions, runtimeSeconds: film.runtimeSeconds };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const video = videoRef.current;
      if (!video || isEmbedActive) return;

      const key = event.key.toLowerCase();
      if (key === ' ' || key === 'k') {
        event.preventDefault();
        togglePlayPause();
      } else if (key === 'arrowleft' || key === 'j') {
        event.preventDefault();
        seekRelative(key === 'j' ? -15 : -10);
      } else if (key === 'arrowright' || key === 'l') {
        event.preventDefault();
        seekRelative(key === 'l' ? 15 : 10);
      } else if (key === 'arrowup') {
        event.preventDefault();
        updateVolume(Math.min(1, keyStateRef.current.volume + 0.1));
      } else if (key === 'arrowdown') {
        event.preventDefault();
        updateVolume(Math.max(0, keyStateRef.current.volume - 0.1));
      } else if (key === 'm') {
        event.preventDefault();
        toggleMute();
      } else if (key === 'f') {
        event.preventDefault();
        toggleFullscreen();
      } else if (key === 'c') {
        const subs = keyStateRef.current.subtitleOptions;
        if (subs.length > 0) {
          event.preventDefault();
          setActiveSubtitle(prev => (prev === 'off' ? subs[0].key : 'off'));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [film.id, isEmbedActive]);

  function togglePlayPause() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) attemptPlay(video);
    else video.pause();
  }

  function seekTo(seconds: number, shouldPlay = false) {
    const video = videoRef.current;
    if (!video) return;
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : film.runtimeSeconds;
    const next = Math.max(0, Math.min(duration, seconds));
    if (video.readyState >= 1) {
      video.currentTime = next;
      if (shouldPlay) attemptPlay(video);
    } else {
      pendingQualitySeekRef.current = next;
      if (shouldPlay) pendingShouldPlayRef.current = true;
    }
    setCurrentTime(next);
  }

  function seekRelative(deltaSeconds: number) {
    const video = videoRef.current;
    if (!video) return;
    seekTo(video.currentTime + deltaSeconds);
  }

  function updateVolume(nextVol: number) {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolume(clamped);
    setMuted(clamped === 0);
    if (videoRef.current) {
      videoRef.current.volume = clamped;
      videoRef.current.muted = clamped === 0;
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    setMuted(next);
    video.muted = next;
  }

  function changePlaybackSpeed(speed: number) {
    setPlaybackRate(speed);
    if (videoRef.current) videoRef.current.playbackRate = speed;
    onPreferencesChange?.({ preferred_playback_speed: speed });
  }

  function changeSubtitleSelection(nextKey: string) {
    setSubtitleError('');
    setActiveSubtitle(nextKey);
    const chosen = subtitleOptions.find(s => s.key === nextKey);
    onPreferencesChange?.({ preferred_subtitle_lang: nextKey === 'off' ? 'off' : (chosen?.lang || nextKey) });
  }

  function switchSourceQuality(url: string) {
    clearScheduledRetries();
    if (url === activeMediaUrl && fallbackIndex === 0) return;
    const video = videoRef.current;
    if (video) {
      pendingQualitySeekRef.current = video.currentTime;
      pendingShouldPlayRef.current = !video.paused || isPlaying;
    }
    setTransientRetryCount(0);
    setFallbackIndex(0);
    setAutoplayBlocked(false);
    setBrowserVerifiedInSession(false);
    hlsStallRecoveriesRef.current = 0;
    setStatusDetail('');
    setSelectedQualityUrl(url);
  }

  function switchHlsLevel(levelIndex: number) {
    setSelectedHlsLevel(levelIndex);
    if (hlsRef.current) hlsRef.current.currentLevel = levelIndex;
  }

  function switchAudioTrack(index: number) {
    setActiveAudioTrack(index);
    if (hlsRef.current) {
      hlsRef.current.audioTrack = index;
      return;
    }
    const video = videoRef.current as (HTMLVideoElement & { audioTracks?: any[] }) | null;
    if (video?.audioTracks) {
      for (let i = 0; i < video.audioTracks.length; i++) {
        video.audioTracks[i].enabled = i === index;
      }
    }
  }

  function toggleFullscreen() {
    const container = containerRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> }) | null;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (container?.requestFullscreen) {
      container.requestFullscreen().catch(() => {
        if (video?.requestFullscreen) video.requestFullscreen().catch(() => {});
      });
    } else if (video?.requestFullscreen) {
      video.requestFullscreen().catch(() => {});
    } else if (video?.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  }

  function handleLocalSubtitleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      if (!raw.trim()) return;
      const vttText = convertClientSrtToVtt(raw);
      const blob = new Blob([vttText], { type: 'text/vtt' });
      const blobUrl = URL.createObjectURL(blob);
      const label = file.name.replace(/\.(vtt|srt)$/i, '');
      setLocalSubTrack(prev => {
        if (prev?.url.startsWith('blob:')) URL.revokeObjectURL(prev.url);
        return { label, url: blobUrl };
      });
      setActiveSubtitle(label);
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  const effectiveDuration = measuredDuration || film.runtimeSeconds;
  const seekPercent = effectiveDuration > 0 ? Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100)) : 0;

  return (
    <div className="auroraPlayerRoot">
      <div className="archiveMotion" ref={containerRef}>
        {playerStatus === 'error' ? (
          <div className="archivePlayerState error" role="alert">
            <strong>Playback unavailable</strong>
            <small>{statusDetail || 'Network error or unsupported stream format in this browser.'}</small>
            <div className="archiveBadgeRow">
              <button
                type="button"
                className="archiveSourceButton"
                onClick={() => {
                  clearScheduledRetries();
                  setStatusDetail('');
                  setTransientRetryCount(0);
                  setFallbackIndex(0);
                  setEmbedLoaded(false);
                  setRetryNonce(n => n + 1);
                }}
              >
                Retry playback
              </button>
              {candidateSources.length > 1 && (
                <button
                  type="button"
                  className="archiveSourceButton"
                  onClick={tryNextSource}
                >
                  Try Next Source
                </button>
              )}
              {onClose && (
                <button type="button" className="archiveSourceButton" onClick={onClose}>
                  Back to Movie Details
                </button>
              )}
            </div>
          </div>
        ) : isEmbedActive && isHttpUrl(activeMediaUrl) ? (
          <>
            <iframe
              key={`${film.id}:${activeMediaUrl}`}
              className="archiveEmbed"
              src={activeMediaUrl}
              title={`${film.title} — Authorized Player`}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="eager"
              onLoad={() => {
                setEmbedLoaded(true);
                setBrowserVerifiedInSession(true);
                setPlayerStatus('iframe');
                setStatusDetail('');
                reportSourceStatus('browser-playback', activeMediaUrl, true);
              }}
              onError={() => {
                advanceToFallbackOrError('Authorized embedded player failed to load', false);
              }}
            />
            {!embedLoaded && (
              <div className="archivePlayerState loading" role="status">
                <span className="archivePlayerSpinner" />
                <strong>Loading authorized embedded player…</strong>
                <small>{statusDetail || `Connecting to ${film.provider} within Aurora`}</small>
              </div>
            )}
          </>
        ) : isHttpUrl(activeMediaUrl) ? (
          <>
            <video
              key={`${film.id}:${activeSource?.id || activeMediaUrl}:${retryNonce}`}
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              aria-label={`${film.title} full movie`}
              onLoadStart={() => {
                setPlayerStatus('loading');
                setIsBuffering(false);
                lastProgressAtRef.current = Date.now();
              }}
              onLoadedMetadata={event => {
                const video = event.currentTarget;
                video.volume = volume;
                video.muted = muted;
                video.playbackRate = playbackRate;
                syncTextTracks(activeSubtitle);
                saveLastSuccessfulSource(film.id, activeMediaUrl);
                setPlayerStatus('ready');
                setIsBuffering(false);
                setTransientRetryCount(0);
                setStatusDetail('');
                lastProgressAtRef.current = Date.now();

                const actualDuration = video.duration;
                setMeasuredDuration(Number.isFinite(actualDuration) ? actualDuration : 0);
                const tolerance = Math.max(10, film.runtimeSeconds * 0.05);
                setDurationStatus(
                  Number.isFinite(actualDuration) && actualDuration > 0
                    ? Math.abs(actualDuration - film.runtimeSeconds) <= tolerance ? 'matched' : 'mismatch'
                    : 'unknown'
                );

                const nativeVideo = video as HTMLVideoElement & { audioTracks?: any[] };
                if (nativeVideo.audioTracks && nativeVideo.audioTracks.length > 1) {
                  const list: AudioOption[] = [];
                  for (let i = 0; i < nativeVideo.audioTracks.length; i++) {
                    const tr = nativeVideo.audioTracks[i];
                    list.push({ index: i, label: tr.label || tr.language || `Track ${i + 1}` });
                    if (tr.enabled) setActiveAudioTrack(i);
                  }
                  setAudioTracks(list);
                }

                if (pendingQualitySeekRef.current !== null && Number.isFinite(actualDuration)) {
                  video.currentTime = Math.min(actualDuration, pendingQualitySeekRef.current);
                  pendingQualitySeekRef.current = null;
                  if (pendingShouldPlayRef.current) {
                    pendingShouldPlayRef.current = false;
                    attemptPlay(video);
                  }
                } else if (autoResumeSeconds !== null && Number.isFinite(actualDuration) && autoResumeSeconds < actualDuration) {
                  video.currentTime = autoResumeSeconds;
                  onConsumeAutoResume();
                  setResumePromptSeconds(null);
                  attemptPlay(video);
                } else if (pendingShouldPlayRef.current || autoPlayOnStart) {
                  pendingShouldPlayRef.current = false;
                  attemptPlay(video);
                }
              }}
              onLoadedData={() => {
                saveLastSuccessfulSource(film.id, activeMediaUrl);
                setPlayerStatus('ready');
                setIsBuffering(false);
                setStatusDetail('');
                lastProgressAtRef.current = Date.now();
              }}
              onCanPlay={() => {
                saveLastSuccessfulSource(film.id, activeMediaUrl);
                setBrowserVerifiedInSession(true);
                reportSourceStatus('browser-playback', activeMediaUrl, true);
                setPlayerStatus('ready');
                setIsBuffering(false);
                lastProgressAtRef.current = Date.now();
              }}
              onWaiting={() => setIsBuffering(true)}
              onStalled={() => setIsBuffering(true)}
              onPlaying={() => {
                saveLastSuccessfulSource(film.id, activeMediaUrl);
                setBrowserVerifiedInSession(true);
                reportSourceStatus('browser-playback', activeMediaUrl, true);
                setPlayerStatus('ready');
                setIsBuffering(false);
                setAutoplayBlocked(false);
                hlsStallRecoveriesRef.current = 0;
                setStatusDetail('');
                setIsPlaying(true);
                setNextCountdown(null);
                lastProgressAtRef.current = Date.now();
              }}
              onPause={event => {
                setIsPlaying(false);
                onProgress(event.currentTarget.currentTime, event.currentTarget.duration, true);
              }}
              onTimeUpdate={event => {
                setIsBuffering(false);
                hlsStallRecoveriesRef.current = 0;
                lastProgressAtRef.current = Date.now();
                const ct = event.currentTarget.currentTime;
                const dur = event.currentTarget.duration;
                latestPlaybackRef.current = { currentTime: ct, duration: Number.isFinite(dur) ? dur : film.runtimeSeconds };
                setCurrentTime(ct);
                onProgress(ct, dur, false);
              }}
              onEnded={event => {
                setIsPlaying(false);
                setIsBuffering(false);
                onProgress(event.currentTarget.duration, event.currentTarget.duration, true);
                if (autoplayNext && nextFilm && onPlayNext) {
                  setNextCountdown(6);
                }
              }}
              onError={event => {
                const mediaErr = event.currentTarget.error;
                const reason = mediaErr?.message || `Media error code ${mediaErr?.code ?? 'unknown'}`;
                advanceToFallbackOrError(reason, true);
              }}
            >
              {subtitleOptions.map(sub => (
                <track
                  key={sub.key}
                  kind="subtitles"
                  src={sub.src}
                  srcLang={sub.lang}
                  label={sub.label}
                  onError={() => setSubtitleError(`Could not load subtitle track "${sub.label}"`)}
                />
              ))}
            </video>

            {playerStatus === 'loading' && (
              <div className="archivePlayerState loading" role="status">
                <span className="archivePlayerSpinner" />
                <strong>
                  {usingFallbackSource
                    ? `Switching to ${activeFormatLabel} mirror (${safeFallbackIndex + 1}/${candidateSources.length})…`
                    : `Loading ${activeFormatLabel} stream…`}
                </strong>
                <small>
                  {statusDetail || (film.moovPosition === 'end'
                    ? 'Indexing archival MP4 header (press Play if your browser defers metadata until playback)…'
                    : 'Verifying media headers and preparing progressive playback')}
                </small>
              </div>
            )}

            {autoplayBlocked && playerStatus === 'ready' && !isPlaying && (
              <div className="archiveAutoplayPrompt" role="dialog" aria-label="Click to start playback">
                <button
                  type="button"
                  className="watchFullMovie"
                  onClick={() => {
                    const video = videoRef.current;
                    if (video) attemptPlay(video);
                  }}
                >
                  <Play size={18} fill="currentColor" /> Click to Start Playback
                </button>
                <small>Your browser blocked automatic playback with sound.</small>
              </div>
            )}

            {isBuffering && playerStatus === 'ready' && !autoplayBlocked && (
              <div className="archiveBufferingPill" role="status">
                <span className="archivePlayerSpinner small" />
                <span>{statusDetail || `Buffering ${activeFormatLabel}…`}</span>
              </div>
            )}

            {nextCountdown !== null && nextFilm && onPlayNext && (
              <div className="archivePlayerState nextUpOverlay" role="status">
                <small>UP NEXT IN {nextCountdown}s</small>
                <strong>{nextFilm.title} ({nextFilm.year})</strong>
                <div className="archiveBadgeRow">
                  <button type="button" className="resumePrimary" onClick={() => onPlayNext(nextFilm.id)}>
                    <SkipForward size={14} /> Play Next Now
                  </button>
                  <button type="button" className="resumeSecondary" onClick={() => setNextCountdown(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="archivePlayerState unavailable" role="status">
            <strong>Currently Unavailable on Aurora</strong>
            <small>No playable MP4, WebM, HLS, or authorized embed source is currently available for this title.</small>
          </div>
        )}
      </div>

      {usingFallbackSource && (playerStatus === 'ready' || playerStatus === 'iframe') && (
        <p className="fallbackNotice">
          Playing from {isEmbedActive ? 'authorized embedded player' : `verified ${activeFormatLabel} mirror`} ({safeFallbackIndex + 1} of {candidateSources.length}).
        </p>
      )}

      {isEmbedActive && directSources.length > 0 && (
        <div className="resumeBanner">
          <span>Playing via authorized {film.provider} embedded player inside Aurora.</span>
          <div className="resumeBannerActions">
            <button
              type="button"
              className="resumePrimary"
              onClick={() => switchSourceQuality(directSources[0].url)}
            >
              Switch to Direct {directSources[0].kind.toUpperCase()} Player
            </button>
          </div>
        </div>
      )}

      {resumePromptSeconds !== null && resumePromptSeconds >= 5 && !isEmbedActive && (
        <div className="resumeBanner">
          <span>You previously watched up to <strong>{formatRuntime(resumePromptSeconds)}</strong>.</span>
          <div className="resumeBannerActions">
            <button
              type="button"
              className="resumePrimary"
              onClick={() => {
                seekTo(resumePromptSeconds, true);
                setResumePromptSeconds(null);
              }}
            >
              Resume from {formatRuntime(resumePromptSeconds)}
            </button>
            <button
              type="button"
              className="resumeSecondary"
              onClick={() => {
                seekTo(0, true);
                setResumePromptSeconds(null);
              }}
            >
              Start from beginning
            </button>
          </div>
        </div>
      )}

      {!isEmbedActive && isHttpUrl(activeMediaUrl) && (
        <div className="playerToolbar">
          <div className="playerSeekBar">
            <input
              type="range"
              className="playerSeekSlider"
              aria-label="Seek timeline"
              min={0}
              max={Math.max(1, Math.floor(effectiveDuration))}
              step={1}
              value={Math.min(Math.floor(effectiveDuration), Math.floor(currentTime))}
              style={{ '--seek-pct': `${seekPercent.toFixed(2)}%` } as React.CSSProperties}
              onChange={e => seekTo(Number(e.target.value))}
            />
          </div>

          <div className="playerToolbarGroup">
            <button type="button" onClick={togglePlayPause}>
              {isPlaying ? <><Pause size={14} /> Pause</> : <><Play size={14} fill="currentColor" /> Play</>}
            </button>
            <button type="button" onClick={() => seekRelative(-15)} aria-label="Rewind 15 seconds">
              <RotateCcw size={14} /> -15s
            </button>
            <button type="button" onClick={() => seekRelative(15)} aria-label="Forward 15 seconds">
              <RotateCw size={14} /> +15s
            </button>
            <span className="playerTimeReadout">
              {formatRuntime(currentTime)} / {formatRuntime(effectiveDuration)} · {activeFormatLabel}
            </span>
          </div>

          <div className="playerToolbarGroup">
            <button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
              {muted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
            <input
              type="range"
              className="playerVolumeSlider"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              aria-label="Volume"
              onChange={e => updateVolume(Number(e.target.value))}
            />

            {[0.75, 1, 1.25, 1.5, 2].map(rate => (
              <button
                key={rate}
                type="button"
                className={playbackRate === rate ? 'selected' : ''}
                onClick={() => changePlaybackSpeed(rate)}
              >
                {rate}x
              </button>
            ))}

            {resolvedSources.length > 1 && (
              <select
                className="playerSelect"
                aria-label="Video source and format"
                value={effectiveSelectedQuality}
                onChange={e => switchSourceQuality(e.target.value)}
              >
                {resolvedSources.map(src => (
                  <option key={src.id} value={src.url}>{src.label} ({src.kind.toUpperCase()})</option>
                ))}
              </select>
            )}

            {hlsLevels.length > 1 && (
              <select
                className="playerSelect"
                aria-label="HLS video quality"
                value={selectedHlsLevel}
                onChange={e => switchHlsLevel(Number(e.target.value))}
              >
                <option value={-1}>Auto</option>
                {hlsLevels.map(l => (
                  <option key={l.index} value={l.index}>{l.label}</option>
                ))}
              </select>
            )}

            {audioTracks.length > 1 && (
              <select
                className="playerSelect"
                aria-label="Audio track"
                value={activeAudioTrack}
                onChange={e => switchAudioTrack(Number(e.target.value))}
              >
                {audioTracks.map(a => (
                  <option key={a.index} value={a.index}>{a.label}</option>
                ))}
              </select>
            )}

            {subtitleOptions.length > 0 && (
              <span className="playerSubSelectWrap">
                <Captions size={14} aria-hidden="true" />
                <select
                  className="playerSelect"
                  aria-label="Subtitles"
                  value={activeSubtitle}
                  onChange={e => changeSubtitleSelection(e.target.value)}
                >
                  <option value="off">Subtitles: Off</option>
                  {subtitleOptions.map(s => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </span>
            )}

            <button
              type="button"
              onClick={() => subUploadRef.current?.click()}
              title="Load external .vtt or .srt subtitle file"
            >
              <Upload size={13} /> Subtitles (.vtt/.srt)
            </button>
            <input
              ref={subUploadRef}
              type="file"
              accept=".vtt,.srt,text/vtt"
              hidden
              onChange={handleLocalSubtitleUpload}
            />

            {candidateSources.length > 1 && (
              <button type="button" onClick={tryNextSource} title="Switch to the next authorized playback source">
                Try Next Source
              </button>
            )}

            {embedSourceCandidate && (
              <button type="button" onClick={() => switchSourceQuality(embedSourceCandidate.url)}>
                Embedded Player
              </button>
            )}

            {nextFilm && onPlayNext && (
              <button type="button" onClick={() => onPlayNext(nextFilm.id)}>
                <SkipForward size={14} /> Next
              </button>
            )}

            <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              <Maximize2 size={14} /> Fullscreen
            </button>

            {onClose && (
              <button type="button" onClick={onClose} aria-label="Close player">
                Close Player
              </button>
            )}
          </div>
        </div>
      )}

      {!isEmbedActive && isHttpUrl(activeMediaUrl) && (
        <div className="excerptControls">
          <span>Jump to scene</span>
          {film.excerpts.map((clip, index) => (
            <button
              key={clip.start}
              className={activeClip === index ? 'selected' : ''}
              onClick={() => {
                setActiveClip(index);
                seekTo(clip.start, true);
              }}
            >
              {clip.label} ({formatRuntime(clip.start)})
            </button>
          ))}
          <small className="shortcutHint">Shortcuts: Space Play/Pause · J/L ±15s · M Mute · F Fullscreen · C Subtitles</small>
        </div>
      )}

      <p className="archiveDesc">{film.description}</p>

      <div className="archiveSourceMeta">
        <div>
          <small>Provider</small>
          <strong>{film.provider}</strong>
        </div>
        <div>
          <small>Runtime</small>
          <strong>
            {formatRuntime(effectiveDuration)}
            {film.completeness === 'incomplete' ? ' (incomplete)' : ' (complete)'}
          </strong>
        </div>
        <div>
          <small>Active Stream ({activeFormatLabel})</small>
          <strong>
            {film.availableQualities.join(', ')}
            {sourceProbe.contentLength ? ` · ${formatBytes(sourceProbe.contentLength)}` : ''}
          </strong>
        </div>
        <div>
          <small>Rights</small>
          <strong>{film.rightsLabel}</strong>
        </div>
      </div>

      {!film.sourceVerified && (
        <p className="fallbackNotice">
          Archival item notice: Copy completeness and rights status are unverified in the catalog. Playback and scrubbing may take extra time on archive servers where the MP4 index is at the end of the file.
        </p>
      )}

      {subtitleError && <p className="fallbackNotice">{subtitleError}</p>}

      <p className={`archiveDurationMatch ${durationStatus === 'matched' ? 'match' : durationStatus === 'mismatch' ? 'mismatch' : ''}`}>
        {durationStatus === 'matched' && (film.sourceVerified
          ? `${browserVerifiedInSession ? 'Browser playback confirmed' : 'Stream headers loaded'} (${activeFormatLabel}): measured duration (${formatRuntime(measuredDuration)}) matches catalog runtime (${formatRuntime(film.runtimeSeconds)}).`
          : `Measured video duration (${formatRuntime(measuredDuration)}) matches listed runtime (${formatRuntime(film.runtimeSeconds)}). Rights/completeness verification pending.`)}
        {durationStatus === 'mismatch' && `Duration notice: measured video duration (${formatRuntime(measuredDuration)}) differs from catalog runtime (${formatRuntime(film.runtimeSeconds)}).`}
        {durationStatus === 'pending' && (sourceProbe.status === 'verified'
          ? `URL & header probe passed (${sourceProbe.signature || sourceProbe.contentType || activeFormatLabel}${sourceProbe.codecs?.length ? ` · ${sourceProbe.codecs.join('+')}` : ''}${sourceProbe.rangeSupported ? ', HTTP Range 206' : ''}${sourceProbe.corsSupported ? ', CORS OK' : ''}). Loading in browser player…`
          : sourceProbe.status === 'failed'
            ? `URL & header probe failed${sourceProbe.error ? ` (${sourceProbe.error})` : ''}; advancing to fallback source.`
            : 'Running URL, container signature, CORS, and HTTP Range checks…')}
        {durationStatus === 'unknown' && (browserVerifiedInSession ? 'Authorized embedded player loaded inside Aurora.' : 'Connecting to authorized embedded player inside Aurora.')}
      </p>

      <div className="archiveCredits">
        <p><strong>Attribution:</strong> {film.attribution}</p>
        <p className="archiveRightsNote">
          <strong>Rights &amp; License:</strong> {film.rightsNote}{' '}
          <a href={film.rightsUrl} target="_blank" rel="noreferrer">Read license / rights statement ↗</a>
        </p>
        {film.countryRestrictions && film.countryRestrictions.length > 0 && (
          <p className="countryRestrictions"><strong>Territorial notice:</strong> {film.countryRestrictions.join(' · ')}</p>
        )}
      </div>
    </div>
  );
}
