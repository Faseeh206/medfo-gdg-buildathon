import { heroFrameKey } from './heroFrameMap.js';

export const HERO_VIDEO_URL = '/hero-video/medisense-scroll-01390491.mp4';
export const HERO_VIDEO_POSTER = '/hero-video/poster.webp';
export const HERO_VIDEO_FPS = 24;
export const HERO_TIMELINE_FRAMES = 480;
export const HERO_MEDIA_MODE = import.meta.env?.VITE_HERO_MEDIA === 'frames' ? 'frames' : 'video';

// The compact video stores each distinct image once. This table preserves the
// original 480-position scroll timing, including repeated image positions.
const timelineKeys = Array.from({ length: HERO_TIMELINE_FRAMES }, (_, index) => heroFrameKey(index));
const videoKeys = [...new Set(timelineKeys)];
const videoIndex = new Map(videoKeys.map((key, index) => [key, index]));
export const HERO_VIDEO_FRAMES = videoKeys.length;

export const heroTimelineFrame = progress =>
  Math.round(Math.max(0, Math.min(1, progress)) * (HERO_TIMELINE_FRAMES - 1));

export const heroVideoFrame = timelineFrame => videoIndex.get(timelineKeys[timelineFrame]);

export function heroPresentedFrame(videoFrame, requestedFrame) {
  return heroVideoFrame(requestedFrame) === videoFrame ? requestedFrame : videoKeys[videoFrame];
}
