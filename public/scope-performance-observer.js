/* SCOPE shared performance baseline.
 * Runs in the website and Capacitor APK because both load the same dist/index.html.
 * Metrics stay local in memory and are written to the console only; no user data,
 * URLs, message content, media URLs, or identifiers are transmitted.
 */
(() => {
  'use strict';
  if (window.__SCOPE_PERFORMANCE_BASELINE__) return;
  window.__SCOPE_PERFORMANCE_BASELINE__ = true;

  const startedAt = performance.now();
  const metrics = {
    version: 1,
    startedAt: new Date(Date.now()).toISOString(),
    environment: window.Capacitor?.isNativePlatform?.() ? 'capacitor' : 'web',
    vitals: { lcp: null, cls: 0, inp: null },
    longTasks: { count: 0, totalMs: 0, maxMs: 0 },
    scrolling: { sessions: 0, framesOver50ms: 0, maxFrameGapMs: 0 },
    media: { playRequests: 0, firstFrames: 0, waiting: 0, stalled: 0, errors: 0 },
    resources: { count: 0, transferBytes: 0, videoCount: 0, imageCount: 0 },
    page: { loadMs: null, domContentLoadedMs: null }
  };

  const safeObserve = (type, callback, options = { buffered: true }) => {
    if (!('PerformanceObserver' in window)) return;
    try {
      const observer = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          try { callback(entry); } catch (_) {}
        }
      });
      observer.observe({ type, ...options });
    } catch (_) {}
  };

  safeObserve('largest-contentful-paint', entry => {
    if (!document.visibilityState || document.visibilityState === 'visible') {
      metrics.vitals.lcp = Math.round(entry.startTime);
    }
  });

  safeObserve('layout-shift', entry => {
    if (!entry.hadRecentInput) metrics.vitals.cls = Number((metrics.vitals.cls + entry.value).toFixed(4));
  });

  safeObserve('event', entry => {
    if (entry.interactionId && entry.duration > 0) {
      metrics.vitals.inp = Math.max(metrics.vitals.inp || 0, Math.round(entry.duration));
    }
  }, { buffered: true, durationThreshold: 40 });

  safeObserve('longtask', entry => {
    const d = entry.duration || 0;
    metrics.longTasks.count++;
    metrics.longTasks.totalMs = Math.round(metrics.longTasks.totalMs + d);
    metrics.longTasks.maxMs = Math.max(metrics.longTasks.maxMs, Math.round(d));
  });

  const updatePageTiming = () => {
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav) return;
    metrics.page.domContentLoadedMs = Math.round(nav.domContentLoadedEventEnd);
    metrics.page.loadMs = Math.round(nav.loadEventEnd || nav.duration);
  };
  if (document.readyState === 'complete') updatePageTiming();
  else window.addEventListener('load', updatePageTiming, { once: true });

  const collectResources = () => {
    const entries = performance.getEntriesByType('resource');
    let transfer = 0, videos = 0, images = 0;
    for (const entry of entries) {
      transfer += entry.transferSize || 0;
      if (entry.initiatorType === 'video' || /\.mp4(?:$|\?)/i.test(entry.name)) videos++;
      if (entry.initiatorType === 'img' || /\.(?:png|jpe?g|webp|avif|gif)(?:$|\?)/i.test(entry.name)) images++;
    }
    metrics.resources = {
      count: entries.length,
      transferBytes: transfer,
      videoCount: videos,
      imageCount: images
    };
  };

  const mediaSeen = new WeakSet();
  const bindMedia = media => {
    if (!(media instanceof HTMLMediaElement) || mediaSeen.has(media)) return;
    mediaSeen.add(media);
    media.addEventListener('play', () => { metrics.media.playRequests++; }, { passive: true });
    media.addEventListener('playing', () => { metrics.media.firstFrames++; }, { passive: true });
    media.addEventListener('waiting', () => { metrics.media.waiting++; }, { passive: true });
    media.addEventListener('stalled', () => { metrics.media.stalled++; }, { passive: true });
    media.addEventListener('error', () => { metrics.media.errors++; }, { passive: true });
  };
  document.querySelectorAll('video,audio').forEach(bindMedia);
  const mediaObserver = 'MutationObserver' in window ? new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        bindMedia(node);
        node.querySelectorAll?.('video,audio').forEach(bindMedia);
      }
    }
  }) : null;
  mediaObserver?.observe(document.documentElement, { childList: true, subtree: true });

  let scrolling = false;
  let rafId = 0;
  let lastFrame = 0;
  let quietTimer = 0;
  const finishScrollSample = () => {
    scrolling = false;
    lastFrame = 0;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };
  const sampleScrollFrame = now => {
    if (!scrolling) return;
    if (lastFrame) {
      const gap = now - lastFrame;
      if (gap > 50) {
        metrics.scrolling.framesOver50ms++;
        metrics.scrolling.maxFrameGapMs = Math.max(metrics.scrolling.maxFrameGapMs, Math.round(gap));
      }
    }
    lastFrame = now;
    rafId = requestAnimationFrame(sampleScrollFrame);
  };
  window.addEventListener('scroll', () => {
    if (!scrolling) {
      scrolling = true;
      metrics.scrolling.sessions++;
      lastFrame = 0;
      rafId = requestAnimationFrame(sampleScrollFrame);
    }
    clearTimeout(quietTimer);
    quietTimer = setTimeout(finishScrollSample, 1800);
  }, { passive: true });

  const snapshot = () => {
    collectResources();
    updatePageTiming();
    return JSON.parse(JSON.stringify(metrics));
  };
  const report = reason => {
    const result = snapshot();
    result.reason = reason;
    result.elapsedMs = Math.round(performance.now() - startedAt);
    console.info('[SCOPE performance baseline]', result);
  };

  window.SCOPEPerformance = Object.freeze({
    snapshot,
    report: () => report('manual'),
    mark: name => {
      if (typeof name === 'string' && /^[a-z0-9_-]{1,40}$/i.test(name)) {
        performance.mark('scope:' + name);
      }
    }
  });

  window.addEventListener('pagehide', () => report('pagehide'), { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') report('hidden');
  });
  setTimeout(() => report('initial-30s'), 30000);
})();
