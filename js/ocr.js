/* Diablo IV Gear & Stats — browser OCR (self-hosted Tesseract.js 6, LSTM, SIMD when available).
   Images are pre-processed on a canvas: crop, upscale, isolate bright text (max RGB channel),
   then contrast-stretch it into dark-on-white text that Tesseract reads much more reliably. */
(function (root) {
  'use strict';

  let workerPromise = null;
  let progressHandler = null;
  let ready = false;

  function assetUrl(rel) {
    return new URL(rel, document.baseURI).href;
  }

  async function getWorker() {
    if (!root.Tesseract) throw new Error('Tesseract.js did not load. Check vendor/tesseract/tesseract.min.js.');
    if (!workerPromise) {
      workerPromise = root.Tesseract.createWorker('eng', 1, {
        workerPath: assetUrl('vendor/tesseract/worker.min.js'),
        corePath: assetUrl('vendor/tesseract/core'),
        langPath: assetUrl('vendor/tesseract/lang'),
        gzip: true,
        workerBlobURL: false,
        logger: m => { if (progressHandler) progressHandler(m); },
        errorHandler: e => { console.warn('[OCR]', e && e.message ? e.message : e); },
      }).then(async worker => {
        await worker.setParameters({
          tessedit_pageseg_mode: '6', // assume a single uniform block of text (tooltips / stat lists)
          preserve_interword_spaces: '1',
        });
        ready = true;
        return worker;
      }).catch(err => {
        workerPromise = null;
        ready = false;
        throw err;
      });
    }
    return workerPromise;
  }

  /* ---------- Image loading / canvas ---------- */
  async function fileToImage(file) {
    if (root.createImageBitmap) {
      try {
        const bmp = await root.createImageBitmap(file);
        return { source: bmp, width: bmp.width, height: bmp.height };
      } catch (e) { /* fall through to <img> */ }
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { resolve({ source: img, width: img.naturalWidth, height: img.naturalHeight, revoke: () => URL.revokeObjectURL(url) }); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image file.')); };
      img.src = url;
    });
  }

  function cropPixels(img, crop) {
    const c = Object.assign({ x: 0, y: 0, w: 1, h: 1 }, crop || {});
    const sx = Math.max(0, Math.round(c.x * img.width));
    const sy = Math.max(0, Math.round(c.y * img.height));
    const sw = Math.max(8, Math.min(img.width - sx, Math.round(c.w * img.width)));
    const sh = Math.max(8, Math.min(img.height - sy, Math.round(c.h * img.height)));
    return { sx, sy, sw, sh };
  }

  function preprocessToCanvas(img, opts) {
    opts = opts || {};
    const mode = opts.mode === 'sheet' ? 'sheet' : 'gear';
    const variant = opts.variant === 'binary' ? 'binary' : 'soft';
    const { sx, sy, sw, sh } = cropPixels(img, opts.crop);

    const targetW = mode === 'sheet' ? 1900 : 1500;
    const minScale = mode === 'sheet' ? 1.5 : 2;
    let scale = Math.max(minScale, targetW / sw);
    // Keep memory sane on very large crops/screenshots.
    const maxW = 2800, maxH = 4200;
    scale = Math.min(scale, maxW / sw, maxH / sh);
    scale = Math.max(1, scale);
    // Never upscale small tooltips beyond 3.5× (diminishing returns, slower OCR).
    scale = Math.min(scale, 3.5);

    const outW = Math.max(8, Math.round(sw * scale));
    const outH = Math.max(8, Math.round(sh * scale));
    const canvas = document.createElement('canvas');
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img.source, sx, sy, sw, sh, 0, 0, outW, outH);

    const imageData = ctx.getImageData(0, 0, outW, outH);
    const d = imageData.data;
    const n = outW * outH;
    const gray = new Uint8Array(n);
    const hist = new Uint32Array(256);
    // max(R,G,B) lifts colored D4 text (yellow legendaries, blue magic, orange uniques).
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const v = Math.max(d[p], d[p + 1], d[p + 2]);
      gray[i] = v;
      hist[v]++;
    }
    // Robust background / foreground levels from a coarse histogram (p60 / p99.5).
    const targetLo = n * 0.60, targetHi = n * 0.995;
    let acc = 0, lo = 0, hi = 255;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= targetLo) { lo = v; break; } }
    // p99.6 from the top (the brightest text pixels)
    acc = 0;
    let top = 255;
    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= n * 0.004) { top = v; break; } }
    hi = top;
    if (hi - lo < 45) { lo = Math.max(0, lo - 20); hi = Math.min(255, hi + 40); }
    const range = Math.max(1, hi - lo);
    const out = ctx.createImageData(outW, outH);
    const o = out.data;

    if (variant === 'binary') {
      // Otsu threshold on the max-channel image, constrained away from pure black.
      let sum = 0, sumB = 0, wB = 0, best = 0, thr = Math.max(90, lo);
      for (let v = 0; v < 256; v++) sum += v * hist[v];
      for (let v = 0; v < 256; v++) {
        wB += hist[v]; if (!wB) continue;
        const wF = n - wB; if (!wF) break;
        sumB += v * hist[v];
        const mB = sumB / wB, mF = (sum - sumB) / wF;
        const between = wB * wF * (mB - mF) * (mB - mF);
        if (between > best) { best = between; thr = v; }
      }
      thr = Math.max(thr, 75);
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        const ink = gray[i] > thr ? 0 : 255;
        o[p] = o[p + 1] = o[p + 2] = ink; o[p + 3] = 255;
      }
    } else {
      // Soft contrast stretch: background becomes white, text becomes dark, edges stay antialiased.
      for (let i = 0, p = 0; i < n; i++, p += 4) {
        let g = (gray[i] - lo) / range;
        g = g < 0 ? 0 : g > 1 ? 1 : g;
        const ink = Math.round(255 - g * 255);
        o[p] = o[p + 1] = o[p + 2] = ink; o[p + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
    return canvas;
  }

  function cleanText(text) {
    return String(text || '')
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async function recognize(img, opts) {
    opts = opts || {};
    if (!img || !img.source) throw new Error('No image loaded.');
    const canvas = preprocessToCanvas(img, opts);
    const worker = await getWorker();
    const psm = opts.psm || '6';
    await worker.setParameters({ tessedit_pageseg_mode: String(psm) });
    const started = performance.now();
    const { data } = await worker.recognize(canvas);
    const elapsed = Math.round(performance.now() - started);
    return {
      text: cleanText(data.text),
      confidence: data.confidence || 0,
      elapsedMs: elapsed,
      width: canvas.width, height: canvas.height,
    };
  }

  /* Real screenshots have coloured text, icons and decorative fonts, and no single
     preprocessing/layout pair wins every time. Run a few passes and let the caller pick the
     read that parses into the most usable item. */
  const GEAR_PASSES = [
    { variant: 'soft', psm: '6', label: 'Standard' },
    { variant: 'soft', psm: '11', label: 'Sparse' },
    { variant: 'binary', psm: '11', label: 'High contrast' },
  ];
  const SHEET_PASSES = [
    { variant: 'soft', psm: '6', label: 'Standard' },
    { variant: 'soft', psm: '11', label: 'Sparse' },
  ];

  async function recognizePasses(img, opts) {
    opts = opts || {};
    if (!img || !img.source) throw new Error('No image loaded.');
    const passes = opts.passes || (opts.mode === 'sheet' ? SHEET_PASSES : GEAR_PASSES);
    const worker = await getWorker();
    const out = [];
    for (let i = 0; i < passes.length; i++) {
      const p = passes[i];
      if (opts.onPass) opts.onPass({ index: i, total: passes.length, label: p.label });
      const canvas = preprocessToCanvas(img, { mode: opts.mode, variant: p.variant, crop: opts.crop });
      await worker.setParameters({ tessedit_pageseg_mode: String(p.psm) });
      const started = performance.now();
      const { data } = await worker.recognize(canvas);
      out.push({
        variant: p.variant, psm: p.psm, label: p.label,
        text: cleanText(data.text),
        confidence: data.confidence || 0,
        elapsedMs: Math.round(performance.now() - started),
        width: canvas.width, height: canvas.height,
      });
    }
    return out;
  }

  function setProgressHandler(fn) { progressHandler = fn; }
  function isReady() { return ready; }

  root.D4OCR = { fileToImage, preprocessToCanvas, recognize, recognizePasses, setProgressHandler, isReady, getWorker };
})(typeof window !== 'undefined' ? window : globalThis);
