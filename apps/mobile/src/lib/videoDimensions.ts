import { createVideoPlayer } from 'expo-video';
import { Platform } from 'react-native';

export type VideoOrientation = 'portrait' | 'landscape' | 'square';
export type VideoResizeMode = 'contain' | 'cover' | 'original';

export type VideoMetadata = {
  width?: number;
  height?: number;
  aspectRatio?: number;
  duration?: number;
};

export type VideoLayout = {
  width: number;
  height: number;
  aspectRatio: number;
  orientation: VideoOrientation;
  displayWidth: number;
  displayHeight: number;
  resizeMode: VideoResizeMode;
};

const DEFAULT_ASPECT_RATIO = 9 / 16;

export function getVideoLayout(
  metadata: VideoMetadata,
  availableWidth: number,
  availableHeight: number,
  mode: VideoResizeMode = 'contain',
): VideoLayout {
  const width = Number.isFinite(metadata.width) && (metadata.width ?? 0) > 0 ? metadata.width! : 0;
  const height = Number.isFinite(metadata.height) && (metadata.height ?? 0) > 0 ? metadata.height! : 0;
  const dimensionsRatio = width > 0 && height > 0 ? width / height : Number.NaN;
  const fallbackRatio = Number.isFinite(availableWidth) && availableWidth > 0 && Number.isFinite(availableHeight) && availableHeight > 0
    ? availableWidth / availableHeight
    : DEFAULT_ASPECT_RATIO;
  const hintedRatio = Number.isFinite(metadata.aspectRatio) && (metadata.aspectRatio ?? 0) > 0 ? metadata.aspectRatio! : Number.NaN;
  const aspectRatio = Number.isFinite(dimensionsRatio) && dimensionsRatio > 0 ? dimensionsRatio :
    Number.isFinite(hintedRatio) ? hintedRatio : fallbackRatio;
  const hasValidDimensions = Number.isFinite(dimensionsRatio) && dimensionsRatio > 0;
  const orientation: VideoOrientation = hasValidDimensions
    ? Math.abs(width - height) / Math.max(width, height) < 0.015 ? 'square' : width > height ? 'landscape' : 'portrait'
    : Math.abs(aspectRatio - 1) < 0.015 ? 'square' : aspectRatio > 1 ? 'landscape' : 'portrait';
  const boundaryWidth = Number.isFinite(availableWidth) && availableWidth > 0 ? availableWidth : 1;
  const boundaryHeight = Number.isFinite(availableHeight) && availableHeight > 0 ? availableHeight : 1;

  let displayWidth: number;
  let displayHeight: number;
  if (mode === 'cover') {
    const scale = Math.max(boundaryWidth / aspectRatio, boundaryHeight);
    displayWidth = aspectRatio * scale;
    displayHeight = scale;
  } else if (mode === 'original') {
    // Natural-ratio cards use the available width, unless that would exceed the feed page height.
    displayWidth = boundaryWidth;
    displayHeight = displayWidth / aspectRatio;
    if (displayHeight > boundaryHeight) {
      displayHeight = boundaryHeight;
      displayWidth = displayHeight * aspectRatio;
    }
  } else {
    const scale = Math.min(boundaryWidth / aspectRatio, boundaryHeight);
    displayWidth = aspectRatio * scale;
    displayHeight = scale;
  }

  return {
    width,
    height,
    aspectRatio,
    orientation,
    displayWidth: Number.isFinite(displayWidth) ? displayWidth : boundaryWidth,
    displayHeight: Number.isFinite(displayHeight) ? displayHeight : boundaryHeight,
    resizeMode: mode,
  };
}

export function chooseVideoResizeMode(metadata: VideoMetadata, availableWidth: number, availableHeight: number): VideoResizeMode {
  const hasDimensions = Number.isFinite(metadata.width) && (metadata.width ?? 0) > 0
    && Number.isFinite(metadata.height) && (metadata.height ?? 0) > 0;
  const hasRatio = Number.isFinite(metadata.aspectRatio) && (metadata.aspectRatio ?? 0) > 0;
  if (!hasDimensions && !hasRatio) return 'contain';
  const layout = getVideoLayout(metadata, availableWidth, availableHeight, 'contain');
  const viewportRatio = availableWidth > 0 && availableHeight > 0 ? availableWidth / availableHeight : DEFAULT_ASPECT_RATIO;
  const closeToViewport = Math.abs(layout.aspectRatio - viewportRatio) / viewportRatio <= 0.12;
  return layout.orientation === 'portrait' && closeToViewport ? 'cover' : 'contain';
}

/** Reads a local upload's dimensions once. Existing feed posts use their saved values or player metadata. */
export async function readVideoMetadata(uri: string): Promise<VideoMetadata> {
  if (Platform.OS === 'web') return readBrowserVideoMetadata(uri);
  let player: ReturnType<typeof createVideoPlayer>;
  try { player = createVideoPlayer(uri); } catch { return {}; }
  return new Promise((resolve) => {
    let settled = false;
    let timeout: ReturnType<typeof setTimeout>;
    let subscription: { remove: () => void } | undefined;
    const finish = (metadata: VideoMetadata) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      subscription?.remove();
      try { player.release(); } catch { /* A platform may already have released the temporary metadata player. */ }
      resolve(metadata);
    };
    timeout = setTimeout(() => finish({}), 8000);
    subscription = player.addListener('sourceLoad', ({ duration, availableVideoTracks }) => {
      const size = availableVideoTracks.find((track) => track.size.width > 0 && track.size.height > 0)?.size;
      finish({ ...(size ? { width: size.width, height: size.height } : {}), ...(duration > 0 ? { duration } : {}) });
    });
    const loadedTrack = player.videoTrack ?? player.availableVideoTracks[0];
    if (loadedTrack?.size.width > 0 && loadedTrack.size.height > 0) {
      finish({ width: loadedTrack.size.width, height: loadedTrack.size.height, ...(player.duration > 0 ? { duration: player.duration } : {}) });
    }
  });
}

function readBrowserVideoMetadata(uri: string): Promise<VideoMetadata> {
  if (typeof document === 'undefined') return Promise.resolve({});
  return new Promise((resolve) => {
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    let settled = false;
    const finish = (metadata: VideoMetadata) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      probe.removeEventListener('loadedmetadata', onLoaded);
      probe.removeEventListener('error', onError);
      probe.removeAttribute('src');
      probe.load();
      resolve(metadata);
    };
    const onLoaded = () => finish({
      ...(probe.videoWidth > 0 && probe.videoHeight > 0 ? { width: probe.videoWidth, height: probe.videoHeight } : {}),
      ...(Number.isFinite(probe.duration) && probe.duration > 0 ? { duration: probe.duration } : {}),
    });
    const onError = () => finish({});
    const timeout = setTimeout(onError, 8000);
    probe.addEventListener('loadedmetadata', onLoaded, { once: true });
    probe.addEventListener('error', onError, { once: true });
    probe.src = uri;
    probe.load();
  });
}
