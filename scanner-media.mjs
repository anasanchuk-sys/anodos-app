// Keep at most one page of decoded pixels in the pipeline.
const full = [{x:0,y:0}, {x:1,y:0}, {x:1,y:1}, {x:0,y:1}];
export const fullFrame = () => full.map(p => ({...p}));
const frame = () => new Promise(resolve => setTimeout(resolve, 0));
let worker, onMainThread = false;

async function run(image, corners, options) {
  if (!onMainThread) {
    try {
      worker ??= new Worker(new URL('./scanner-worker.mjs?v=1', import.meta.url), {type:'module'});
      return await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Processing timeout')), 60000);
        worker.onerror = event => {
          event.preventDefault();
          clearTimeout(timer);
          reject(new Error('Worker unavailable'));
        };
        worker.onmessage = ({data}) => {
          clearTimeout(timer);
          if (data.failed) reject(new Error('Processing failed'));
          else resolve(data.result);
        };
        worker.postMessage({image, corners, options}, [image.data.buffer]);
      });
    } catch (error) {
      worker?.terminate();
      worker = null;
      onMainThread = true;
      // A detached buffer needs to be reconstructed from the source image.
      if (!image.data.byteLength) throw error;
    }
  }
  await frame();
  if (!corners) return (await import('./scanner-detect.mjs?v=1')).detectDocument(image);
  return (await import('./scanner-process.mjs?v=1')).processScan(image, corners, options);
}

function canvas(width, height) {
  if (typeof document === 'undefined') return new OffscreenCanvas(width, height);
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}
function fit(source, limit) {
  const width = source.naturalWidth || source.width;
  const height = source.naturalHeight || source.height;
  if (!width || !height || Math.max(width, height) > 50 * Math.min(width, height)) throw new Error('Invalid dimensions');
  const ratio = Math.min(1, limit / Math.max(width, height));
  const c = canvas(Math.round(width * ratio), Math.round(height * ratio));
  const ctx = c.getContext('2d', {willReadFrequently: true});
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return c;
}
function encode(c, quality) {
  if (c.convertToBlob) return c.convertToBlob({type:'image/jpeg', quality});
  return new Promise((resolve, reject) => c.toBlob(b => b?.type === 'image/jpeg' ? resolve(b) : reject(new Error('JPEG failed')), 'image/jpeg', quality));
}
async function decodeHeic(blob) {
  const {heicTo} = await import('./assets/vendor/heic-to-1.6.7.js');
  let timer, expired = false;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => {
      expired = true;
      reject(new Error('HEIC decoding timeout'));
    }, 45000);
  });
  try {
    const decoding = heicTo({blob, type:'bitmap'}).then(bitmap => {
      if (expired) bitmap.close();
      return bitmap;
    });
    return await Promise.race([decoding, limit]);
  } finally { clearTimeout(timer); }
}
async function drawSource(blob, edge) {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    image.src = url;
    try { await image.decode(); }
    catch (e) {
      if (!/image\/hei[cf]/i.test(blob.type) && !/\.hei[cf]$/i.test(blob.name)) throw e;
      const bitmap = await decodeHeic(blob);
      try { return fit(bitmap, edge); } finally { bitmap.close(); }
    }
    return fit(image, edge);
  } finally {
    image.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}
function takePixels(c) {
  const image = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  c.width = c.height = 1;
  return {width:image.width, height:image.height, data:image.data};
}

// Encode in the processing worker when possible. Main-thread canvas exports
// may wait for idle time on each page in a long batch.
export async function encodeScan({width, height, data}) {
  const result = canvas(width, height);
  result.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
  const thumb = fit(result, 175);
  try {
    const [jpeg, small] = await Promise.all([encode(result, 0.91), encode(thumb, 0.82)]);
    return {width, height, jpeg, small};
  } finally {
    result.width = result.height = thumb.width = thumb.height = 1;
  }
}

export async function scanPage(page, edits = {}) {
  const next = {...page, ...edits};
  const source = await drawSource(next.file, 3100);
  try {
    if (!next.corners) {
      const detect = () => run(takePixels(fit(source, 900)));
      const usingWorker = !onMainThread;
      let detection;
      try { detection = await detect(); }
      catch {
        if (usingWorker && onMainThread) detection = await detect().catch(() => null);
      }
      next.auto = detection?.corners || null;
      next.review = !detection || detection.confidence < 0.8;
      next.corners = next.auto || fullFrame();
      next.rotation = 0;
      next.mode = 'color';
    }
    const options = {rotation:next.rotation, mode:next.mode, maxEdge:2400};
    const firstTry = !onMainThread;
    let output;
    try { output = await run(takePixels(source), next.corners, options); }
    catch (e) {
      if (!firstTry || !onMainThread) throw e;
      output = await run(takePixels(await drawSource(next.file, 3100)), next.corners, options);
    }
    const {width, height, jpeg, small} = output.jpeg ? output : await encodeScan(output);
    return {...next, width, height, jpeg, url:URL.createObjectURL(jpeg), thumbnail:URL.createObjectURL(small)};
  } finally {
    source.width = source.height = 1;
  }
}
export async function forCrop(file) {
  const src = await drawSource(file, 1400);
  try { return URL.createObjectURL(await encode(src, 0.92)); }
  finally { src.width = src.height = 1; }
}
export function releasePage(page) {
  URL.revokeObjectURL(page.url);
  URL.revokeObjectURL(page.thumbnail);
}
