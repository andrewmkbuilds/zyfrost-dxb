import fs from "fs";
import path from "path";
import sharp from "sharp";

const INPUT = path.resolve("public/media/zyfrost-pendant-original.jpg");
const OUT_JSON = path.resolve("src/data/pendantGeometry.json");
const OUT_ALBEDO = path.resolve("public/media/pendant-albedo.webp");
const OUT_NORMAL = path.resolve("public/media/pendant-normal.webp");
const OUT_ROUGH = path.resolve("public/media/pendant-roughness.webp");
const OUT_DEBUG = path.resolve(
  "C:/Users/myida/.gemini/antigravity/brain/83587049-3b63-4811-b072-05ba083adf0e/scratch/pendant-contour-check.svg"
);

function rdp(points, eps) {
  if (points.length <= 3) return points;
  let maxDist = 0;
  let idx = 0;
  const [x1, y1] = points[0];
  const [x2, y2] = points[points.length - 1];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    let dist;
    if (lenSq === 0) {
      dist = Math.hypot(px - x1, py - y1);
    } else {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      dist = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    if (dist > maxDist) {
      maxDist = dist;
      idx = i;
    }
  }
  if (maxDist > eps) {
    const left = rdp(points.slice(0, idx + 1), eps);
    const right = rdp(points.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[points.length - 1]];
}

function signedArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % ring.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function pointInPoly(pt, ring) {
  let inside = false;
  const [x, y] = pt;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Exact directed pixel-grid boundary extraction (guaranteed 100% closed, non-crossing loops).
 * Every filled pixel (x,y) emits 4 CCW boundary edges where its 4-neighbor is empty.
 */
function extractExactClosedLoops(mask, w, h) {
  const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : mask[y * w + x]);
  // Map start vertex "x,y" -> list of end vertices [ex, ey]
  const outEdges = new Map();
  const addEdge = (x1, y1, x2, y2) => {
    const k = `${x1},${y1}`;
    let list = outEdges.get(k);
    if (!list) {
      list = [];
      outEdges.set(k, list);
    }
    list.push([x2, y2, false]);
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!get(x, y)) continue;
      // Top edge (empty above): right -> left (CCW in image y-down coords)
      if (!get(x, y - 1)) addEdge(x + 1, y, x, y);
      // Left edge (empty left): top -> bottom
      if (!get(x - 1, y)) addEdge(x, y, x, y + 1);
      // Bottom edge (empty below): left -> right
      if (!get(x, y + 1)) addEdge(x, y + 1, x + 1, y + 1);
      // Right edge (empty right): bottom -> top
      if (!get(x + 1, y)) addEdge(x + 1, y + 1, x + 1, y);
    }
  }

  const loops = [];
  for (const [startKey, list] of outEdges.entries()) {
    for (const edge of list) {
      if (edge[2]) continue;
      const [sx, sy] = startKey.split(",").map(Number);
      const loop = [[sx, sy]];
      edge[2] = true;
      let cx = edge[0];
      let cy = edge[1];
      let prevDx = cx - sx;
      let prevDy = cy - sy;

      let guard = 0;
      while ((cx !== sx || cy !== sy) && guard < 100000) {
        guard++;
        loop.push([cx, cy]);
        const cands = outEdges.get(`${cx},${cy}`);
        if (!cands) break;
        // Prefer sharpest right turn (keeps components cleanly separated at diagonal kiss vertices)
        let chosen = null;
        let bestScore = -999;
        for (const c of cands) {
          if (c[2]) continue;
          const dx = c[0] - cx;
          const dy = c[1] - cy;
          // Cross product in y-down coords: right turn > straight > left turn
          const cross = prevDx * dy - prevDy * dx;
          const dot = prevDx * dx + prevDy * dy;
          const score = cross > 0 ? 3 : dot > 0 ? 2 : 1;
          if (score > bestScore) {
            bestScore = score;
            chosen = c;
          }
        }
        if (!chosen) break;
        chosen[2] = true;
        prevDx = chosen[0] - cx;
        prevDy = chosen[1] - cy;
        cx = chosen[0];
        cy = chosen[1];
      }

      if (cx === sx && cy === sy && loop.length >= 12) {
        // Compress collinear grid steps first
        const compressed = [];
        for (let i = 0; i < loop.length; i++) {
          const prev = loop[(i - 1 + loop.length) % loop.length];
          const cur = loop[i];
          const next = loop[(i + 1) % loop.length];
          const dx1 = cur[0] - prev[0];
          const dy1 = cur[1] - prev[1];
          const dx2 = next[0] - cur[0];
          const dy2 = next[1] - cur[1];
          if (dx1 * dy2 - dy1 * dx2 !== 0) compressed.push(cur);
        }
        if (compressed.length >= 4) loops.push(compressed);
      }
    }
  }
  return loops;
}

// Gentle 1-pass Laplacian smoothing on closed polygon to soften stair-stepping without shrinking sharp points
function smoothLoop(pts, weight = 0.25) {
  const n = pts.length;
  return pts.map((p, i) => {
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    return [
      p[0] * (1 - weight) + ((prev[0] + next[0]) * 0.5) * weight,
      p[1] * (1 - weight) + ((prev[1] + next[1]) * 0.5) * weight,
    ];
  });
}

function dilate(src, w, h, r) {
  const dst = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let hit = 0;
      for (let dy = -r; dy <= r && !hit; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -r; dx <= r; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= w) continue;
          if (dx * dx + dy * dy <= r * r && src[yy * w + xx]) {
            hit = 1;
            break;
          }
        }
      }
      dst[y * w + x] = hit;
    }
  }
  return dst;
}

function erode(src, w, h, r) {
  const dst = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let ok = 1;
      for (let dy = -r; dy <= r && ok; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) { ok = 0; break; }
        for (let dx = -r; dx <= r; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= w) { ok = 0; break; }
          if (dx * dx + dy * dy <= r * r && !src[yy * w + xx]) {
            ok = 0;
            break;
          }
        }
      }
      dst[y * w + x] = ok;
    }
  }
  return dst;
}

// Keep only the single largest 4-connected foreground island (eliminates stray speckles)
function keepLargestComponent(mask, w, h) {
  const labels = new Int32Array(w * h);
  let curLabel = 0;
  let bestLabel = 0;
  let bestCount = 0;
  const stack = new Int32Array(w * h);

  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || labels[i]) continue;
    curLabel++;
    let top = 0;
    stack[top++] = i;
    labels[i] = curLabel;
    let count = 0;
    while (top > 0) {
      const idx = stack[--top];
      count++;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0 && mask[idx - 1] && !labels[idx - 1]) { labels[idx - 1] = curLabel; stack[top++] = idx - 1; }
      if (x + 1 < w && mask[idx + 1] && !labels[idx + 1]) { labels[idx + 1] = curLabel; stack[top++] = idx + 1; }
      if (y > 0 && mask[idx - w] && !labels[idx - w]) { labels[idx - w] = curLabel; stack[top++] = idx - w; }
      if (y + 1 < h && mask[idx + w] && !labels[idx + w]) { labels[idx + w] = curLabel; stack[top++] = idx + w; }
    }
    if (count > bestCount) {
      bestCount = count;
      bestLabel = curLabel;
    }
  }

  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (labels[i] === bestLabel) out[i] = 1;
  }
  return out;
}

async function run() {
  const { data: rgb, info } = await sharp(INPUT)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;

  const rawMask = new Uint8Array(W * H);
  const lum = new Float32Array(W * H);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 3;
      const l = 0.299 * rgb[idx] + 0.587 * rgb[idx + 1] + 0.114 * rgb[idx + 2];
      lum[y * W + x] = l;

      let isChain = false;
      if (y < 156) {
        isChain = true;
      } else if (y < 270) {
        const t = (y - 156) / (270 - 156);
        const minX = 426 + t * 20;
        const maxX = 534 - t * 20;
        if (x < minX || x > maxX) isChain = true;
      }

      if (!isChain && l > 18) {
        rawMask[y * W + x] = 1;
      }
    }
  }

  const closed = keepLargestComponent(erode(dilate(rawMask, W, H, 3), W, H, 3), W, H);

  // Downsample 2x cleanly to 480x480 and keep largest connected component
  const S = 480;
  const smallRaw = new Uint8Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const sum =
        closed[y * 2 * W + x * 2] +
        closed[y * 2 * W + x * 2 + 1] +
        closed[(y * 2 + 1) * W + x * 2] +
        closed[(y * 2 + 1) * W + x * 2 + 1];
      smallRaw[y * S + x] = sum >= 2 ? 1 : 0;
    }
  }
  const small = keepLargestComponent(smallRaw, S, S);

  const rawLoops = extractExactClosedLoops(small, S, S);

  const polys = rawLoops
    .map((loop) => {
      const smoothed = smoothLoop(smoothLoop(loop, 0.25), 0.2);
      const half = Math.floor(smoothed.length / 2);
      const part1 = rdp(smoothed.slice(0, half + 1), 0.7);
      const part2 = rdp(smoothed.slice(half).concat([smoothed[0]]), 0.7);
      const simp = part1.slice(0, -1).concat(part2.slice(0, -1));
      const area = signedArea(simp);
      return { pts: simp, area, absArea: Math.abs(area) };
    })
    .filter((p) => p.pts.length >= 4 && p.absArea > 36);

  polys.sort((a, b) => b.absArea - a.absArea);

  const depths = polys.map((p, i) => {
    let d = 0;
    const sample = p.pts[0];
    for (let j = 0; j < polys.length; j++) {
      if (i !== j && polys[j].absArea > p.absArea && pointInPoly(sample, polys[j].pts)) {
        d++;
      }
    }
    return d;
  });

  // Bounding box from main outer polygon
  const outerPoly = polys[0];
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (const [x, y] of outerPoly.pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const span = Math.max(maxX - minX, maxY - minY);

  const WORLD_SCALE = 3.55;
  const toWorld = ([x, y]) => [
    Number((((x - cx) / span) * WORLD_SCALE).toFixed(4)),
    Number((((cy - y) / span) * WORLD_SCALE).toFixed(4)),
  ];

  const shapes = [];
  const outerRing = outerPoly.pts.map(toWorld);
  if (signedArea(outerRing) < 0) outerRing.reverse();

  const holes = [];
  for (let hi = 1; hi < polys.length; hi++) {
    if (depths[hi] === 1 && pointInPoly(polys[hi].pts[0], outerPoly.pts)) {
      const holeRing = polys[hi].pts.map(toWorld);
      if (signedArea(holeRing) > 0) holeRing.reverse();
      holes.push(holeRing);
    }
  }
  shapes.push({ outer: outerRing, holes });

  // Verify zero abnormal long edges in outer contour!
  let maxSeg = 0;
  for (let i = 0; i < outerRing.length; i++) {
    const a = outerRing[i];
    const b = outerRing[(i + 1) % outerRing.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d > maxSeg) maxSeg = d;
  }
  console.log("Max outer contour segment length (world units):", maxSeg.toFixed(4));

  // Save crisp SVG check file so we can verify silhouette visually
  const svgPaths = [
    `M ${outerPoly.pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L ")} Z`,
    ...polys
      .slice(1)
      .filter((_, idx) => depths[idx + 1] === 1)
      .map((h) => `M ${h.pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L ")} Z`),
  ].join(" ");
  fs.writeFileSync(
    OUT_DEBUG,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" style="background:#050505"><path d="${svgPaths}" fill="#cfd8e8" fill-rule="evenodd" stroke="#7aa7ff" stroke-width="1"/></svg>`
  );

  const bailLeftAnchor = toWorld([216, 102]);
  const bailRightAnchor = toWorld([264, 102]);
  const bailTopCenter = toWorld([240, 82]);

  const sparkles = [];
  const step = 28;
  for (let y = 175; y < 745; y += step) {
    for (let x = 90; x < 890; x += step) {
      let bestL = 0, bx = x, by = y;
      for (let dy = 0; dy < step; dy += 2) {
        for (let dx = 0; dx < step; dx += 2) {
          const xx = x + dx, yy = y + dy;
          if (xx < W && yy < H && closed[yy * W + xx] && lum[yy * W + xx] > bestL) {
            bestL = lum[yy * W + xx];
            bx = xx;
            by = yy;
          }
        }
      }
      if (bestL > 224) {
        const [wx, wy] = toWorld([bx / 2, by / 2]);
        sparkles.push({ x: wx, y: wy, intensity: Number((bestL / 255).toFixed(2)) });
      }
    }
  }
  sparkles.sort((a, b) => b.intensity - a.intensity);

  const uvTransform = {
    cx: Number((cx / S).toFixed(5)),
    cy: Number((cy / S).toFixed(5)),
    spanNorm: Number((span / S).toFixed(5)),
    worldScale: WORLD_SCALE,
  };

  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify({
      uvTransform,
      bailAnchors: { left: bailLeftAnchor, right: bailRightAnchor, top: bailTopCenter },
      sparkles: sparkles.slice(0, 42),
      shapes,
    })
  );

  // Regenerate luminous crisp silver/platinum Albedo, softer smooth Normal, and polished Roughness maps
  const albedoBuf = Buffer.alloc(W * H * 3);
  const normalBuf = Buffer.alloc(W * H * 3);
  const roughBuf = Buffer.alloc(W * H * 3);

  const sampleLum = (x, y) => {
    const xx = Math.max(0, Math.min(W - 1, x));
    const yy = Math.max(0, Math.min(H - 1, y));
    return closed[yy * W + xx] ? lum[yy * W + xx] / 255 : 0;
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const p = i * 3;
      const inside = closed[i] === 1;

      if (inside) {
        // Luminous sterling silver & bright pavé albedo
        albedoBuf[p] = Math.min(255, Math.round(rgb[p] * 1.18 + 26));
        albedoBuf[p + 1] = Math.min(255, Math.round(rgb[p + 1] * 1.19 + 28));
        albedoBuf[p + 2] = Math.min(255, Math.round(rgb[p + 2] * 1.22 + 32));

        const tl = sampleLum(x - 1, y - 1);
        const t = sampleLum(x, y - 1);
        const tr = sampleLum(x + 1, y - 1);
        const l = sampleLum(x - 1, y);
        const rr = sampleLum(x + 1, y);
        const bl = sampleLum(x - 1, y + 1);
        const bb = sampleLum(x, y + 1);
        const br = sampleLum(x + 1, y + 1);

        const gx = (tr + 2 * rr + br - (tl + 2 * l + bl)) * 1.75;
        const gy = (bl + 2 * bb + br - (tl + 2 * t + tr)) * 1.75;
        const gz = 1.0;
        const inv = 1 / Math.hypot(gx, gy, gz);

        normalBuf[p] = Math.round((-gx * inv * 0.5 + 0.5) * 255);
        normalBuf[p + 1] = Math.round((gy * inv * 0.5 + 0.5) * 255);
        normalBuf[p + 2] = Math.round((gz * inv * 0.5 + 0.5) * 255);

        const v = lum[i] / 255;
        const rough = Math.round((0.36 - Math.pow(v, 0.8) * 0.3) * 255);
        roughBuf[p] = rough;
        roughBuf[p + 1] = rough;
        roughBuf[p + 2] = rough;
      } else {
        albedoBuf[p] = 195;
        albedoBuf[p + 1] = 202;
        albedoBuf[p + 2] = 214;
        normalBuf[p] = 128;
        normalBuf[p + 1] = 128;
        normalBuf[p + 2] = 255;
        roughBuf[p] = 30;
        roughBuf[p + 1] = 30;
        roughBuf[p + 2] = 30;
      }
    }
  }

  await sharp(albedoBuf, { raw: { width: W, height: H, channels: 3 } })
    .webp({ quality: 92 })
    .toFile(OUT_ALBEDO);
  await sharp(normalBuf, { raw: { width: W, height: H, channels: 3 } })
    .webp({ quality: 88 })
    .toFile(OUT_NORMAL);
  await sharp(roughBuf, { raw: { width: W, height: H, channels: 3 } })
    .webp({ quality: 85 })
    .toFile(OUT_ROUGH);

  const totalVerts = outerRing.length + holes.reduce((a, h) => a + h.length, 0);
  console.log(
    `EXTRACTION V2 OK: 1 outer, ${holes.length} holes, ${totalVerts} vertices, JSON=${fs.statSync(OUT_JSON).size}B`
  );
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
