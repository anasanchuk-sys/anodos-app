// Image coordinates describe pixel edges. The full frame runs from (0,0) to
// (width,height), and sampling takes place at the centres of the output pixels.
function pageGeometry(source, corners, rotation, maxEdge) {
  const {width, height} = source;
  if (!Array.isArray(corners) || corners.length !== 4) throw new RangeError("Expected four page corners.");
  // Starting at the bottom left for a clockwise quarter turn also rotates the
  // sampling grid. No second RGBA buffer is needed for rotation.
  const points = corners.map((_, i) => {
    const {x, y} = corners[(i + 4 - rotation / 90) % 4];
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      throw new RangeError("Page corner outside the photograph.");
    }
    return {x: x * width, y: y * height};
  });
  const sides = points.map((p, i) => {
    const q = points[(i + 1) % 4], r = points[(i + 2) % 4];
    if ((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) <= 1e-6) {
      throw new RangeError("Page corners must form a clockwise convex quadrilateral.");
    }
    return Math.hypot(q.x - p.x, q.y - p.y);
  });

  // Solve the projective map from a unit square back into the photograph.
  const [p, q, r, s] = points;
  const dx = p.x - q.x + r.x - s.x, dy = p.y - q.y + r.y - s.y;
  const det = (q.x - r.x) * (s.y - r.y) - (s.x - r.x) * (q.y - r.y);
  const g = (dx * (s.y - r.y) - dy * (s.x - r.x)) / det;
  const h = (dy * (q.x - r.x) - dx * (q.y - r.y)) / det;
  const a = q.x * (1 + g) - p.x, b = s.x * (1 + h) - p.x;
  const d = q.y * (1 + g) - p.y, e = s.y * (1 + h) - p.y;

  // Estimate the physical page ratio from the two orthogonal directions of a
  // flat sheet. With parallel edges or noisy corners the focal length is poorly
  // constrained, so use a moderate field of view and limit the correction.
  const ax = a - width * g / 2, ay = d - height * g / 2;
  const bx = b - width * h / 2, by = e - height * h / 2;
  const size2 = Math.max(width, height) ** 2;
  const estimate = -(ax * bx + ay * by) / (g * h);
  const focal2 = estimate >= 0.3 * size2 && estimate <= 2.25 * size2 ? estimate : 0.72 * size2;
  const observed = (sides[0] + sides[2]) / (sides[1] + sides[3]);
  const ratio = Math.sqrt((ax * ax + ay * ay + focal2 * g * g) / (bx * bx + by * by + focal2 * h * h));
  let aspect = Math.min(observed * 1.25, Math.max(observed / 1.25, ratio));
  // Base the snap on long/short sides so turning the page cannot change it.
  const skew = Math.abs(Math.log(sides[0] / sides[2])) + Math.abs(Math.log(sides[1] / sides[3]));
  if (skew > 0.02 && Math.abs(Math.max(aspect, 1 / aspect) / Math.SQRT2 - 1) < 0.045) {
    aspect = aspect > 1 ? Math.SQRT2 : Math.SQRT1_2;
  }
  const edge = Math.min(maxEdge, Math.round(Math.max(...sides)));
  const outWidth = Math.max(1, Math.round(edge * Math.min(1, aspect)));
  const outHeight = Math.max(1, Math.round(edge * Math.min(1, 1 / aspect)));
  return {outWidth, outHeight, a, b, c: p.x, d, e, f: p.y, g, h};
}

function rectify({data, width, height}, map) {
  const {outWidth, outHeight, a, b, c, d, e, f, g, h} = map;
  const output = new Uint8ClampedArray(outWidth * outHeight * 4);
  let pos = 0;
  for (let y = 0; y < outHeight; y++) {
    const v = (y + 0.5) / outHeight;
    const x0 = b * v + c, y0 = e * v + f, w0 = h * v + 1;
    for (let x = 0; x < outWidth; x++) {
      const u = (x + 0.5) / outWidth;
      const inv = 1 / (w0 + g * u);
      const sx = Math.max(0, Math.min(width - 1, (x0 + a * u) * inv - 0.5));
      const sy = Math.max(0, Math.min(height - 1, (y0 + d * u) * inv - 0.5));
      const ix = sx | 0, iy = sy | 0;
      const tx = sx - ix, ty = sy - iy;
      const tl = 4 * (iy * width + ix), tr = ix + 1 < width ? tl + 4 : tl;
      const bl = iy + 1 < height ? tl + 4 * width : tl, br = bl + (tr - tl);
      // Bilinear interpolation, compositing transparent PNG pixels onto paper.
      const aa = (1 - tx) * (1 - ty) * data[tl + 3] / 255;
      const ab = tx * (1 - ty) * data[tr + 3] / 255;
      const ac = (1 - tx) * ty * data[bl + 3] / 255;
      const ad = tx * ty * data[br + 3] / 255;
      const white = 255 * (1 - aa - ab - ac - ad);
      for (let k = 0; k < 3; k++) {
        output[pos++] = white + aa * data[tl + k] + ab * data[tr + k] + ac * data[bl + k] + ad * data[br + k];
      }
      output[pos++] = 255;
    }
  }
  return {data: output, width: outWidth, height: outHeight};
}

function percentile(histogram, offset, count, fraction) {
  let remaining = Math.ceil(count * fraction);
  for (let i = 0; i < 256; i++) {
    remaining -= histogram[offset + i];
    if (remaining <= 0) return i;
  }
  return 255;
}

// A shaded table heading can fill several complete tiles. Close narrow dips
// in the illumination estimate along each axis so the shading stays visible.
// Extending the ends before both passes keeps a continuous gradient intact.
function preserveShading(grid, cols, rows) {
  const peaks = new Uint8Array(Math.max(cols, rows) + 4);
  function close(start, stride, count) {
    for (let i = -2; i < count + 2; i++) {
      let peak = 0;
      for (let j = Math.max(0, i - 2); j <= Math.min(count - 1, i + 2); j++) {
        peak = Math.max(peak, grid[start + j * stride]);
      }
      peaks[i + 2] = peak;
    }
    for (let i = 0; i < count; i++) {
      grid[start + i * stride] = Math.min(peaks[i], peaks[i + 1], peaks[i + 2], peaks[i + 3], peaks[i + 4]);
    }
  }
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < rows; j++) close(3 * j * cols + k, 3, cols);
    for (let i = 0; i < cols; i++) close(3 * i + k, 3 * cols, rows);
  }
}

// Estimate the paper colour on a coarse grid. Percentiles reject text and
// specks. The per-channel estimates correct both shading and warm room light.
function paperGrid({data, width, height}) {
  const cell = Math.max(12, Math.max(width, height) / 42);
  const cols = Math.max(1, Math.round(width / cell));
  const rows = Math.max(1, Math.round(height / cell));
  const samples = new Uint8Array(cols * rows * 3);
  const local = new Uint32Array(768), global = new Uint32Array(768);
  const step = Math.max(1, Math.round(cell / 28));
  for (let j = 0; j < rows; j++) {
    const startY = Math.round(j * height / rows), endY = Math.round((j + 1) * height / rows);
    for (let i = 0; i < cols; i++) {
      const startX = Math.round(i * width / cols), endX = Math.round((i + 1) * width / cols);
      local.fill(0);
      let count = 0;
      for (let y = startY; y < endY; y += step) {
        for (let x = startX; x < endX; x += step) {
          const p = (y * width + x) * 4;
          local[data[p]]++;
          local[256 + data[p + 1]]++;
          local[512 + data[p + 2]]++;
          count++;
        }
      }
      for (let k = 0; k < 3; k++) {
        const value = percentile(local, k * 256, count, 0.78);
        samples[3 * (j * cols + i) + k] = value;
        global[k * 256 + value]++;
      }
    }
  }

  const base = [0, 1, 2].map(k => percentile(global, k * 256, cols * rows, 0.9));
  const brightest = Math.max(96, ...base);
  for (let k = 0; k < 3; k++) base[k] = Math.max(base[k], brightest * 0.75);
  const paper = new Uint8Array(samples.length), window = new Uint8Array(9);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      // Median filtering fills isolated dark cells over dense paragraphs.
      for (let k = 0; k < 3; k++) {
        let n = 0;
        for (let y = j - 1; y <= j + 1; y++) {
          const row = Math.max(0, Math.min(rows - 1, y)) * cols;
          for (let x = i - 1; x <= i + 1; x++) {
            window[n++] = samples[3 * (row + Math.max(0, Math.min(cols - 1, x))) + k];
          }
        }
        paper[3 * (j * cols + i) + k] = window.sort()[4];
      }
    }
  }
  preserveShading(paper, cols, rows);
  const gains = new Float32Array(samples.length), level = new Float32Array(3);
  for (let p = 0; p < paper.length; p += 3) {
    for (let k = 0; k < 3; k++) level[k] = paper[p + k] / base[k];
    // A coloured region is more likely a logo or a stamp than a shadow.
    // Fall back to the overall paper tint instead of whitening its ink.
    const high = Math.max(...level);
    const colour = Math.min(1, Math.max(0, (high - Math.min(...level) - 0.04) * 10));
    for (let k = 0; k < 3; k++) {
      const light = level[k] + colour * (high - level[k]);
      const white = Math.max(80, base[k] * Math.max(0.45, light));
      gains[p + k] = 1.018 / white;
    }
  }
  return {cols, rows, gains};
}

function luma(data, i) {
  return (data[i] + 2 * data[i + 1] + data[i + 2] + 2) >> 2;
}

function contrast(t) {
  return t <= 0 ? 0 : 255 * t * (0.24 + 0.76 * t);
}

function enhance(page, gray) {
  const {data, width, height} = page;
  const {cols, rows, gains} = paperGrid(page);
  // Interpolate gains across cell centres, then apply a restrained unsharp
  // mask to dark strokes. Only one original luminance row is kept in memory.
  const row = new Float32Array(3 * (cols + 1));
  const previous = new Uint8Array(width);
  for (let y = 0; y < height; y++) {
    const v = Math.max(0, (y + 0.5) * rows / height - 0.5);
    const j = v | 0, ty = v - j;
    const above = 3 * j * cols, below = 3 * Math.min(rows - 1, j + 1) * cols;
    for (let k = 0; k < 3 * cols; k++) {
      row[k] = gains[above + k] * (1 - ty) + gains[below + k] * ty;
    }
    row.copyWithin(3 * cols, 3 * (cols - 1), 3 * cols);
    let left = 0;
    for (let x = 0; x < width; x++) {
      const u = Math.max(0, (x + 0.5) * cols / width - 0.5);
      const i = u | 0, tx = u - i, k = 3 * i;
      const p = (y * width + x) * 4;
      const light = luma(data, p);
      let detail = 0;
      if (x && y && x + 1 < width && y + 1 < height) {
        const average = (previous[x] + left + luma(data, p + 4) + luma(data, p + width * 4)) * 0.25;
        detail = Math.min(12, Math.max(0, (average - light - 3) * 0.42));
      }
      previous[x] = left = light;
      const r = (data[p] - detail) * (row[k] * (1 - tx) + row[k + 3] * tx);
      const g = (data[p + 1] - detail) * (row[k + 1] * (1 - tx) + row[k + 4] * tx);
      const b = (data[p + 2] - detail) * (row[k + 2] * (1 - tx) + row[k + 5] * tx);
      if (gray) {
        data[p] = data[p + 1] = data[p + 2] = contrast(0.299 * r + 0.587 * g + 0.114 * b);
      } else {
        data[p] = contrast(r);
        data[p + 1] = contrast(g);
        data[p + 2] = contrast(b);
      }
    }
  }
}

/** Return an opaque RGBA page, without changing the source or the corners. */
export function processScan(source, corners, {mode = "color", rotation = 0, maxEdge = 2400} = {}) {
  const {data, width, height} = source;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 ||
      data?.length !== width * height * 4) throw new RangeError("Invalid source image.");
  if (!["color", "gray", "original"].includes(mode) || ![0, 90, 180, 270].includes(rotation) ||
      !Number.isInteger(maxEdge) || maxEdge < 1) throw new RangeError("Invalid scan options.");
  const page = rectify(source, pageGeometry(source, corners, rotation, maxEdge));
  if (mode !== "original") enhance(page, mode === "gray");
  return page;
}
