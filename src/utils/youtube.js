const YOUTUBE_OEMBED_URL = 'https://www.youtube.com/oembed';
const youtubeMetadataCache = new Map();

export const getYouTubeVideoId = rawUrl => {
  if (!rawUrl) {
    return '';
  }

  const shortMatch = rawUrl.match(/youtu\.be\/([^?&/]+)/i);
  if (shortMatch?.[1]) {
    return shortMatch[1];
  }

  const watchMatch = rawUrl.match(/[?&]v=([^?&/]+)/i);
  if (watchMatch?.[1]) {
    return watchMatch[1];
  }

  const embedMatch = rawUrl.match(/youtube\.com\/embed\/([^?&/]+)/i);
  if (embedMatch?.[1]) {
    return embedMatch[1];
  }

  const shortsMatch = rawUrl.match(/youtube\.com\/shorts\/([^?&/]+)/i);
  if (shortsMatch?.[1]) {
    return shortsMatch[1];
  }

  return '';
};

export const getYouTubeThumbnail = rawUrl => {
  const videoId = getYouTubeVideoId(rawUrl);

  if (!videoId) {
    return '';
  }

  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

const formatSeconds = totalSeconds => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const paddedMinutes =
    hours > 0 ? String(minutes).padStart(2, '0') : String(minutes);
  const paddedSeconds = String(seconds).padStart(2, '0');

  return hours > 0
    ? `${hours}:${paddedMinutes}:${paddedSeconds}`
    : `${paddedMinutes}:${paddedSeconds}`;
};

const formatIsoDuration = isoDuration => {
  if (!isoDuration) {
    return '';
  }

  const matches = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i);
  if (!matches) {
    return '';
  }

  const hours = Number(matches[1] ?? 0);
  const minutes = Number(matches[2] ?? 0);
  const seconds = Number(matches[3] ?? 0);

  return formatSeconds(hours * 3600 + minutes * 60 + seconds);
};

const parseDurationFromHtml = html => {
  if (!html || typeof html !== 'string') {
    return '';
  }

  const lengthSecondsMatch = html.match(/"lengthSeconds":"(\d+)"/i);
  if (lengthSecondsMatch?.[1]) {
    return formatSeconds(Number(lengthSecondsMatch[1]));
  }

  const approxDurationMatch = html.match(/"approxDurationMs":"(\d+)"/i);
  if (approxDurationMatch?.[1]) {
    return formatSeconds(Math.floor(Number(approxDurationMatch[1]) / 1000));
  }

  const isoDurationMatch = html.match(/itemprop="duration" content="(PT[^"]+)"/i);
  if (isoDurationMatch?.[1]) {
    return formatIsoDuration(isoDurationMatch[1]);
  }

  return '';
};

const fetchOEmbedMetadata = async rawUrl => {
  const response = await fetch(
    `${YOUTUBE_OEMBED_URL}?url=${encodeURIComponent(rawUrl)}&format=json`,
  );

  if (!response.ok) {
    throw new Error(`oEmbed request failed with status ${response.status}`);
  }

  return response.json();
};

const fetchDurationMetadata = async rawUrl => {
  const response = await fetch(rawUrl);

  if (!response.ok) {
    throw new Error(`Video page request failed with status ${response.status}`);
  }

  const html = await response.text();
  return parseDurationFromHtml(html);
};

export const fetchYouTubeMetadata = async rawUrl => {
  const fallbackImage = getYouTubeThumbnail(rawUrl);

  if (!rawUrl) {
    return {
      title: '',
      singer: '',
      duration: '',
      image: '',
    };
  }

  if (youtubeMetadataCache.has(rawUrl)) {
    return youtubeMetadataCache.get(rawUrl);
  }

  const [oembedResult, durationResult] = await Promise.allSettled([
    fetchOEmbedMetadata(rawUrl),
    fetchDurationMetadata(rawUrl),
  ]);

  const oembed =
    oembedResult.status === 'fulfilled' ? oembedResult.value : null;
  const duration =
    durationResult.status === 'fulfilled' ? durationResult.value : '';

  const metadata = {
    title: oembed?.title ?? '',
    singer: oembed?.author_name ?? '',
    duration,
    image: oembed?.thumbnail_url ?? fallbackImage,
  };

  youtubeMetadataCache.set(rawUrl, metadata);

  return metadata;
};
