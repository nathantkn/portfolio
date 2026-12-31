#!/usr/bin/env node
/**
 * Generates `src/data/world.ts`: world-atlas countries (Natural Earth 1:110m,
 * public domain) pre-projected into a flat 1000×500 viewBox, using the Miller
 * projection in `src/lib/projection.mjs` (shared with the marker placement).
 *
 *   node scripts/build-world.mjs path/to/countries-110m.json [path/to/ne_110m_lakes.geojson]
 *
 * The optional lakes file (Natural Earth 1:110m lakes, public domain) cuts the
 * big lakes — the Great Lakes, Baikal, Victoria… — out of the land. The
 * countries layer runs borders through lakes, so without it they're solid.
 *
 * Dependency-free: the TopoJSON is decoded by hand. The output is committed,
 * so the site itself never needs this script, d3 or the network.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { project, K as k, TX as tx, TY as ty, TOP_LAT, latAtY } from '../src/lib/projection.mjs';

const src = process.argv[2];
const lakesSrc = process.argv[3];
if (!src) {
  console.error('usage: node scripts/build-world.mjs <countries-110m.json> [ne_110m_lakes.geojson]');
  process.exit(1);
}
const out = fileURLToPath(new URL('../src/data/world.ts', import.meta.url));
const topo = JSON.parse(readFileSync(src, 'utf8'));

/* --- Path serialisation -------------------------------------------------- */

const r1 = (n) => Math.round(n * 10) / 10;
const fmt = (n) => {
  const s = String(r1(n) || 0);
  return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s;
};

/** Relative-coordinate path: about half the bytes of absolute coordinates. */
function ringPath(points, close) {
  let d = '';
  let px = 0, py = 0;
  points.forEach(([lon, lat], i) => {
    const [x, y] = project(lon, lat).map(r1);
    if (i === 0) {
      d += `M${fmt(x)} ${fmt(y)}`;
    } else {
      const dx = r1(x - px), dy = r1(y - py);
      if (dx === 0 && dy === 0) return; // collapsed by rounding
      const sx = fmt(dx), sy = fmt(dy);
      d += `l${sx}${sy.startsWith('-') ? '' : ' '}${sy}`;
    }
    px = x; py = y;
  });
  return close ? d + 'z' : d;
}

/* --- TopoJSON decode ----------------------------------------------------- */

const { scale: [sx, sy], translate: [ox, oy] } = topo.transform;
const arcs = topo.arcs.map((arc) => {
  let a = 0, b = 0;
  return arc.map(([dx, dy]) => [(a += dx) * sx + ox, (b += dy) * sy + oy]);
});

function ring(indices) {
  const pts = [];
  for (const i of indices) {
    const arc = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
    // Consecutive arcs share their joining point.
    pts.push(...(pts.length ? arc.slice(1) : arc));
  }
  return pts;
}

/* --- Antimeridian cut ---------------------------------------------------- */

// A few rings (Chukotka, Wrangel Island, one Fiji island) straddle ±180°, so a
// naive projection draws a line straight across the map. d3 clips these at
// render time; here each such ring is unwrapped into continuous longitudes
// and clipped into its east and west halves instead.

/** Sutherland–Hodgman against one vertical line, in lon/lat space. */
function clipLon(pts, limit, keepBelow) {
  const inside = ([lon]) => (keepBelow ? lon <= limit : lon >= limit);
  const cross = (a, b) => {
    const t = (limit - a[0]) / (b[0] - a[0]);
    return [limit, a[1] + t * (b[1] - a[1])];
  };
  const outPts = [];
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i], prev = pts[(i + pts.length - 1) % pts.length];
    if (inside(cur)) {
      if (!inside(prev)) outPts.push(cross(prev, cur));
      outPts.push(cur);
    } else if (inside(prev)) {
      outPts.push(cross(prev, cur));
    }
  }
  return outPts;
}

function splitAtAntimeridian(pts) {
  if (!pts.some((p, i) => i && Math.abs(p[0] - pts[i - 1][0]) > 180)) return [pts];
  // Unwrap: shift each point by ±360 so no step exceeds 180°.
  const un = [pts[0].slice()];
  for (let i = 1; i < pts.length; i++) {
    let lon = pts[i][0];
    const prev = un[i - 1][0];
    while (lon - prev > 180) lon -= 360;
    while (prev - lon > 180) lon += 360;
    un.push([lon, pts[i][1]]);
  }
  // The unwrapped ring overflows on one side only: past +180 or below -180.
  const shift = Math.max(...un.map(([lon]) => lon)) > 180 ? -360 : 360;
  const shifted = un.map(([lon, lat]) => [lon + shift, lat]);
  const pieces = shift < 0
    ? [clipLon(un, 180, true), clipLon(shifted, -180, false)]
    : [clipLon(un, -180, false), clipLon(shifted, 180, true)];
  return pieces.filter((r) => r.length >= 3);
}

const countries = [];
for (const g of topo.objects.countries.geometries) {
  const name = g.properties?.name;
  if (!name || name === 'Antarctica' || !g.arcs) continue;
  const polys = g.type === 'Polygon' ? [g.arcs] : g.arcs;
  let d = '';
  for (const poly of polys) {
    for (const r of poly) {
      for (const piece of splitAtAntimeridian(ring(r))) d += ringPath(piece, true);
    }
  }
  countries.push({ n: name, d });
}

/* --- Lakes (optional) ----------------------------------------------------- */

let lakes = '';
if (lakesSrc) {
  const geo = JSON.parse(readFileSync(lakesSrc, 'utf8'));
  for (const f of geo.features ?? []) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    // Outer rings only: an island inside a lake would just be land again.
    for (const poly of polys) lakes += ringPath(poly[0], true);
  }
  console.log(`lakes: ${geo.features?.length ?? 0} features`);
}

/* --- Frame + graticule --------------------------------------------------- */

const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);

// On a flat map the "sphere" is just the viewBox rectangle (the ocean).
const sphere = 'M0 0H1000V500H0z';

// Straight lines every 10°, edge to edge. Meridians and parallels are
// straight on a cylindrical projection, so two points each is enough.
const bottomLat = latAtY(500);
let graticule = '';
for (const lon of range(-170, 170, 10)) {
  graticule += ringPath([[lon, TOP_LAT], [lon, bottomLat]], false);
}
for (const lat of range(-50, 80, 10)) {
  graticule += ringPath([[-180, lat], [180, lat]], false);
}

/* --- Emit ---------------------------------------------------------------- */

const body = `/**
 * GENERATED by scripts/build-world.mjs. Do not edit by hand.
 *
 * Natural Earth 1:110m country shapes (public domain, via world-atlas 2.0.2),
 * projected flat (Miller, see src/lib/projection.mjs) into a 1000×500
 * viewBox spanning ±180° and ${TOP_LAT}°N to ${(-bottomLat).toFixed(1)}°S. Antarctica
 * removed. Use \`project\` from \`src/lib/projection.mjs\` to place points.
 */

export interface WorldShapes {
  /** Projection scale and translate: screen = [tx + k·x, ty − k·y]. */
  k: number;
  tx: number;
  ty: number;
  /** The map's background rectangle (the ocean). */
  sphere: string;
  /** 10° graticule. */
  graticule: string;
  /** Large lakes, drawn over the land in the ocean colour ('' if none). */
  lakes: string;
  /** \`n\` is the Natural Earth name, \`d\` the SVG path. */
  countries: { n: string; d: string }[];
}

export const WORLD: WorldShapes = ${JSON.stringify({ k, tx, ty, sphere, graticule, lakes, countries })};
`;

writeFileSync(out, body);
console.log(`wrote ${out}: ${countries.length} countries, ${(body.length / 1024).toFixed(1)} KB, k=${k.toFixed(3)}`);
