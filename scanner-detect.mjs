// Coordinates refer to pixel boundaries, so the whole image is [0, width] × [0, height].
// Each side is a line through many independent light/dark transitions. Requiring
// evidence for all four avoids cropping a full-frame scan down to a block of text.
const clamp = x => Math.max(0, Math.min(1, x));
const at = (line, t) => line.m * t + line.b;

function paperChannel(data, size) {
  const values = new Uint8ClampedArray(size);
  for (let i = 0, p = 0; i < size; i++, p += 4) {
    const r = data[p], g = data[p + 1], b = data[p + 2];
    // A coloured desk can be as bright as a sheet of neutral paper.
    values[i] = (r * 3 + g * 6 + b) / 10 - (Math.max(r, g, b) - Math.min(r, g, b)) * 0.2;
  }
  return values;
}

// Scan inwards from one image border. Keep multiple candidates per ray so that
// a shadow, another sheet, or something on the table cannot hide the actual edge.
function scanRays(channel, width, height, vertical, reverse) {
  const depth = vertical ? width : height;
  const span = vertical ? height : width;
  const d = Math.max(2, Math.round(Math.min(width, height) * 0.007));
  const step = Math.max(1, Math.round(span / 112));
  const across = vertical ? width : 1;
  const along = vertical ? 1 : width;
  const limit = Math.min(Math.floor(depth * 0.66), depth - 3 * d);
  const sum = new Float64Array(limit + 3 * d + 1);
  const rays = [];
  for (let t = 1; t < span - 1; t += step) {
    const start = t * across + (reverse ? depth - 1 : 0) * along;
    const stride = reverse ? -along : along;
    for (let i = 0, p = start; i + 1 < sum.length; i++, p += stride) {
      sum[i + 1] = sum[i] + (channel[p - across] + 2 * channel[p] + channel[p + across]) / 4;
    }
    const peaks = [];
    let previous = 0;
    for (let i = d + 1; i <= limit; i++) {
      const inside = (sum[i + d] - sum[i]) / d;
      const delta = inside - (sum[i] - sum[i - d]) / d;
      const rising = delta >= previous;
      previous = delta;
      if (!rising || delta < 6 || inside < 60) continue;
      const next = (sum[i + d + 1] - 2 * sum[i + 1] + sum[i - d + 1]) / d;
      if (next > delta) continue;
      // Thin dark rules and letters usually have white paper on BOTH sides.
      const outer = Math.max(0, i - 4 * d);
      const background = (sum[i - d] - sum[outer]) / (i - d - outer);
      const inner = (sum[i + 3 * d] - sum[i + d]) / (2 * d);
      const sustained = inner - background;
      if (sustained < Math.max(3, 0.12 * delta)) continue;
      // Look farther behind an ink-dark band than a faint edge. This rejects
      // repeated printed rows without sampling too far into a lighting gradient.
      let brightest = background;
      const range = delta > 100 ? 8 * d : 5 * d;
      for (let j = i - 2 * d; j >= d && j >= i - range; j -= d) {
        brightest = Math.max(brightest, (sum[j] - sum[j - d]) / d);
      }
      if (inside - brightest < 0.08 * delta) continue;
      const weight = Math.sqrt(clamp((delta * 0.7 + sustained * 0.3) / 80));
      peaks.push({ pos: reverse ? depth - i : i, weight, rank: weight * (1 - 0.4 * i / depth) });
    }
    peaks.sort((a, b) => b.rank - a.rank);
    rays.push({ t: t + 0.5, peaks: peaks.slice(0, 6) });
  }
  return rays;
}

function nearest(peaks, prediction, tolerance) {
  let best;
  for (const peak of peaks) {
    const distance = Math.abs(peak.pos - prediction);
    if (distance <= tolerance) {
      tolerance = distance;
      best = peak;
    }
  }
  return best;
}

function refine(line, rays, tolerance) {
  // Refit to the strongest consistent boundary at sub-bin precision.
  for (const radius of [tolerance * 1.7, tolerance]) {
    let w = 0, x = 0, y = 0, xx = 0, xy = 0;
    for (const { t, peaks } of rays) {
      const peak = nearest(peaks, at(line, t), radius);
      if (!peak) continue;
      const { pos, weight } = peak;
      w += weight;
      x += t * weight;
      y += pos * weight;
      xx += t * t * weight;
      xy += t * pos * weight;
    }
    const det = w * xx - x * x;
    if (det <= 0) return null;
    const m = (w * xy - x * y) / det;
    line = { m, b: (y - m * x) / w };
  }
  return line;
}

function findLines(rays, depth, span, tolerance) {
  // Vote for slope and position at the centre of the image. Split votes across
  // adjacent bins to avoid losing a faint line exactly between two bins.
  const votes = new Float32Array(Math.ceil(depth / tolerance) + 2);
  const candidates = [];
  const steps = Math.ceil(0.9 * span / tolerance);
  for (let k = -steps; k <= steps; k++) {
    const m = k * 0.9 / steps;
    votes.fill(0);
    for (const { t, peaks } of rays) {
      const shift = (t - span / 2) * m;
      for (const { pos, weight } of peaks) {
        const bin = (pos - shift) / tolerance;
        if (bin < 0 || bin > votes.length - 2) continue;
        const i = Math.floor(bin);
        votes[i] += weight * (i + 1 - bin);
        votes[i + 1] += weight * (bin - i);
      }
    }
    for (let i = 1; i < votes.length - 1; i++) {
      if (votes[i] < rays.length * 0.055 || votes[i] < votes[i - 1] || votes[i] <= votes[i + 1]) continue;
      candidates.push({ m, b: i * tolerance - m * span / 2, votes: votes[i] });
    }
  }
  candidates.sort((a, b) => b.votes - a.votes);
  const lines = [];
  for (const candidate of candidates) {
    const line = refine(candidate, rays, tolerance);
    if (!line || Math.abs(line.m) > 0.95) continue;
    if (lines.some(other => Math.abs(line.b - other.b) + Math.abs(at(line, span) - at(other, span)) < tolerance * 5)) continue;
    lines.push({ ...line, rays });
    if (lines.length === 4) break;
  }
  return lines;
}

function intersect(vertical, horizontal) {
  const det = 1 - vertical.m * horizontal.m;
  const x = (vertical.b + vertical.m * horizontal.b) / det;
  return { x, y: at(horizontal, x) };
}

// Move automatic boundaries 0.25% of the sheet inwards on each side to keep
// mixed paper/background pixels out of the scan. Manual corners are unaffected.
function insetCorners(quad, width, height) {
  const cx = quad.reduce((sum, point) => sum + point.x, 0) / 4;
  const cy = quad.reduce((sum, point) => sum + point.y, 0) / 4;
  return quad.map(({ x, y }) => ({
    x: clamp((x + 0.005 * (cx - x)) / width),
    y: clamp((y + 0.005 * (cy - y)) / height)
  }));
}

function support(line, start, end, tolerance) {
  const margin = (end - start) * 0.04;
  let count = 0, hits = 0, strength = 0;
  for (const { t, peaks } of line.rays) {
    if (t < start + margin || t > end - margin) continue;
    count++;
    const peak = nearest(peaks, at(line, t), tolerance);
    if (peak) {
      hits++;
      strength += peak.weight;
    }
  }
  if (!count || hits < count * 0.46) return 0;
  return (hits * 0.55 + strength * 0.45) / count;
}

/** Detect a light sheet on a camera preview. Returns normalised TL, TR, BR, BL
 * corners and a confidence score, or null if manual cropping is safer. */
export function detectDocument({ data, width, height }) {
  const short = Math.min(width, height);
  if (short < 48 || data.length !== width * height * 4) return null;
  const channel = paperChannel(data, width * height);
  const tolerance = Math.max(2, short * 0.006);
  const sides = [];
  for (const vertical of [true, false]) {
    for (const reverse of [false, true]) {
      const rays = scanRays(channel, width, height, vertical, reverse);
      const lines = findLines(rays, vertical ? width : height, vertical ? height : width, tolerance);
      if (!lines.length) return null;
      sides.push(lines);
    }
  }
  let best = null, bestRank = 0;
  for (const left of sides[0]) for (const right of sides[1]) {
    for (const top of sides[2]) for (const bottom of sides[3]) {
      const a = intersect(left, top), b = intersect(right, top);
      const c = intersect(right, bottom), d = intersect(left, bottom);
      const quad = [a, b, c, d];
      if (quad.some(({ x, y }) => x < -1 || y < -1 || x > width + 1 || y > height + 1)) continue;
      if (Math.min(b.x - a.x, c.x - d.x) < width * 0.21 || Math.min(d.y - a.y, c.y - b.y) < height * 0.21) continue;
      const area = ((c.x - a.x) * (d.y - b.y) - (c.y - a.y) * (d.x - b.x)) / (2 * width * height);
      if (area < 0.16) continue;
      const scores = [
        support(left, a.y, d.y, tolerance), support(right, b.y, c.y, tolerance),
        support(top, a.x, b.x, tolerance), support(bottom, d.x, c.x, tolerance)
      ];
      const weakest = Math.min(...scores);
      if (!weakest) continue;
      const mean = scores.reduce((sum, x) => sum + x, 0) / 4;
      const confidence = 0.7 * mean + 0.3 * weakest;
      const rank = confidence + 0.22 * area;
      if (confidence < 0.55 || rank <= bestRank) continue;
      bestRank = rank;
      best = { corners: insetCorners(quad, width, height), confidence };
    }
  }
  return best;
}
