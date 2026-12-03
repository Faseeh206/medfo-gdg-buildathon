import { useEffect, useRef } from 'react';
import {
  HERO_VIDEO_URL, HERO_VIDEO_FPS, HERO_VIDEO_FRAMES, HERO_TIMELINE_FRAMES,
  heroTimelineFrame, heroVideoFrame, heroPresentedFrame,
} from '../utils/heroVideo';

export default function HeroVideoSequence({ registerRenderer, onReady, onPresented, onError }) {
  const viewportRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const video = videoRef.current;
    const network = new AbortController();
    const hasFrameCallback = typeof video.requestVideoFrameCallback === 'function';
    let requested = 0, presented = -1, lastTimeline = -1;
    let raf = 0, frameCallback = 0, inFlight = false, ready = false, disposed = false;
    let requestedAt = performance.now();
    let objectUrl;

    function publish(frame) {
      if (disposed) return;
      presented = Math.max(0, Math.min(HERO_VIDEO_FRAMES - 1, frame));
      const timeline = heroPresentedFrame(presented, requested);
      video.dataset.videoFrame = String(presented + 1);
      video.dataset.frame = String(timeline + 1);
      if (lastTimeline !== timeline) {
        lastTimeline = timeline;
        onPresented(timeline / (HERO_TIMELINE_FRAMES - 1));
      }
      if (import.meta.env.DEV && presented === heroVideoFrame(requested)) {
        video.dataset.inputLagMs = (performance.now() - requestedAt).toFixed(1);
      }
      if (!ready) { ready = true; onReady(); }
    }

    function seek() {
      if (disposed || document.hidden || video.readyState < 2) return;
      const target = heroVideoFrame(requested);
      if (target === presented) {
        // Cards can advance through repeated source images without another seek.
        publish(presented);
        return;
      }
      if (inFlight || video.seeking) return;
      inFlight = true;
      // Seek just inside a frame, avoiding timestamp rounding at its boundary.
      video.currentTime = Math.min(video.duration - 0.001, (target + 0.1) / HERO_VIDEO_FPS);
    }

    function queueSeek() {
      if (!disposed && !raf) raf = requestAnimationFrame(() => { raf = 0; seek(); });
    }

    function onVideoFrame(_now, metadata) {
      if (disposed) return;
      inFlight = false;
      publish(Math.round(metadata.mediaTime * HERO_VIDEO_FPS));
      frameCallback = video.requestVideoFrameCallback(onVideoFrame);
      queueSeek();
    }

    function onSeeked() {
      if (!hasFrameCallback) {
        inFlight = false;
        publish(Math.floor(video.currentTime * HERO_VIDEO_FPS));
      }
      // Finish each seek before applying the latest requested position. Replacing
      // an unfinished seek on every scroll event can starve the media decoder.
      queueSeek();
    }

    function resize() {
      const width = viewport.clientWidth, height = viewport.clientHeight;
      const sourceWidth = video.videoWidth || 1920, sourceHeight = video.videoHeight || 1080;
      const crop = sourceHeight * 5 / 1080;
      const scale = Math.max(width / sourceWidth, height / (sourceHeight - crop * 2));
      const drawWidth = sourceWidth * scale, drawHeight = sourceHeight * scale;
      // Match the original canvas cover fit and five-pixel letterbox crop.
      Object.assign(video.style, {
        width: `${drawWidth}px`, height: `${drawHeight}px`,
        left: `${(width - drawWidth) / 2}px`, top: `${(height - drawHeight) / 2}px`,
      });
      video.dataset.sourceSize = `${sourceWidth}x${sourceHeight}`;
      queueSeek();
    }

    function onLoadedData() {
      resize();
      if (!ready || !hasFrameCallback) publish(Math.floor(video.currentTime * HERO_VIDEO_FPS));
      queueSeek();
    }

    function onMediaError() {
      if (!disposed && video.error?.code !== 1) onError();
    }

    video.addEventListener('loadedmetadata', resize);
    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onMediaError);
    document.addEventListener('visibilitychange', queueSeek);
    const observer = new ResizeObserver(resize);
    observer.observe(viewport);
    if (hasFrameCallback) frameCallback = video.requestVideoFrameCallback(onVideoFrame);

    registerRenderer(progress => {
      const next = heroTimelineFrame(progress);
      if (next !== requested) requestedAt = performance.now();
      requested = next;
      video.dataset.targetFrame = String(requested + 1);
      queueSeek();
    });
    // Fetch the compact file once. A paused <video> can otherwise suspend its
    // preload and issue new range requests during every scroll-driven seek.
    // Only compressed bytes are retained; the browser owns decoded video frames.
    fetch(HERO_VIDEO_URL, { signal: network.signal, cache: 'force-cache', priority: 'high' })
      .then(response => {
        if (!response.ok || !response.headers.get('content-type')?.startsWith('video/')) {
          throw new Error('Hero video could not load');
        }
        return response.blob();
      })
      .then(blob => {
        if (disposed) return;
        objectUrl = URL.createObjectURL(blob);
        video.src = objectUrl;
        video.load();
      })
      .catch(error => {
        if (!disposed && error.name !== 'AbortError') onError();
      });
    resize();

    return () => {
      disposed = true;
      network.abort();
      registerRenderer(null);
      cancelAnimationFrame(raf);
      if (hasFrameCallback) video.cancelVideoFrameCallback(frameCallback);
      observer.disconnect();
      video.removeEventListener('loadedmetadata', resize);
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onMediaError);
      document.removeEventListener('visibilitychange', queueSeek);
      video.removeAttribute('src');
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [registerRenderer, onReady, onPresented, onError]);

  return <div ref={viewportRef} className="hero-sequence hero-video-sequence" aria-hidden="true">
    <video ref={videoRef} muted playsInline preload="auto" disablePictureInPicture
      data-frame="0" data-frame-count={HERO_TIMELINE_FRAMES} data-quality="video-1080p" tabIndex={-1} />
  </div>;
}
