/**
 * 千寻旅记 · SVG 基础图形转多边形（开发期辅助）
 * 姓名：林润臣  学号：24001010712  时间：2026-12-10
 *
 * 说明：支持 path 的 M/L/H/V/C/Q/Z、circle、rect，供图标实验脚本使用。
 *
 */
'use strict';

const CURVE_STEPS = 10;

function circlePts(cx, cy, rx, ry = rx, n = 48) {
  const out = [];
  for (let k = 0; k < n; k += 1) {
    const a = (Math.PI * 2 * k) / n;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

function roundRectPts(x, y, w, h, r) {
  if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const pts = [];
  const corner = (cx, cy, a0) => {
    for (let k = 0; k <= 8; k += 1) {
      const a = a0 + (Math.PI / 2) * (k / 8);
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  corner(x + w - r, y + r, -Math.PI / 2);
  corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, Math.PI / 2);
  corner(x + r, y + r, Math.PI);
  return pts;
}

function pathToPolylines(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:[eE][-+]?\d+)?/g) || [];
  const lines = [];
  let cur = null;
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let i = 0;
  const number = () => {
    while (i < tokens.length && /[A-Za-z]/.test(tokens[i])) i += 1;
    const v = tokens[i];
    i += 1;
    return v === undefined ? 0 : Number(v);
  };
  const startLine = (px, py) => {
    if (cur && cur.pts.length > 1) lines.push(cur);
    cur = { pts: [[px, py]] };
  };
  const lineTo = (px, py) => {
    if (!cur) startLine(x, y);
    cur.pts.push([px, py]);
    x = px;
    y = py;
  };
  const cubic = (c1, c2, p) => {
    const x0 = x;
    const y0 = y;
    for (let k = 1; k <= CURVE_STEPS; k += 1) {
      const t = k / CURVE_STEPS;
      const mt = 1 - t;
      cur.pts.push([
        mt * mt * mt * x0 + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * p[0],
        mt * mt * mt * y0 + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * p[1]
      ]);
    }
    x = p[0];
    y = p[1];
  };
  const quad = (c1, p) => {
    const x0 = x;
    const y0 = y;
    for (let k = 1; k <= CURVE_STEPS; k += 1) {
      const t = k / CURVE_STEPS;
      const mt = 1 - t;
      cur.pts.push([mt * mt * x0 + 2 * mt * t * c1[0] + t * t * p[0], mt * mt * y0 + 2 * mt * t * c1[1] + t * t * p[1]]);
    }
    x = p[0];
    y = p[1];
  };
  while (i < tokens.length) {
    const cmd = tokens[i];
    if (/[A-Za-z]/.test(cmd)) {
      i += 1;
      const rel = cmd === cmd.toLowerCase();
      const c = cmd.toUpperCase();
      if (c === 'M') {
        const px = number();
        const py = number();
        const nx = rel ? x + px : px;
        const ny = rel ? y + py : py;
        startLine(nx, ny);
        x = nx; y = ny; sx = nx; sy = ny;
        // 后续的成对坐标视为 L
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const qx = number();
          const qy = number();
          lineTo(rel ? x + qx : qx, rel ? y + qy : qy);
        }
      } else if (c === 'L') {
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const qx = number();
          const qy = number();
          lineTo(rel ? x + qx : qx, rel ? y + qy : qy);
        }
      } else if (c === 'H') {
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const qx = number();
          lineTo(rel ? x + qx : qx, y);
        }
      } else if (c === 'V') {
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const qy = number();
          lineTo(x, rel ? y + qy : qy);
        }
      } else if (c === 'C') {
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const a1 = number(); const b1 = number(); const a2 = number(); const b2 = number(); const a3 = number(); const b3 = number();
          const c1 = rel ? [x + a1, y + b1] : [a1, b1];
          const c2 = rel ? [x + a2, y + b2] : [a2, b2];
          const p = rel ? [x + a3, y + b3] : [a3, b3];
          if (!cur) startLine(x, y);
          cubic(c1, c2, p);
        }
      } else if (c === 'Q') {
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const a1 = number(); const b1 = number(); const a2 = number(); const b2 = number();
          const c1 = rel ? [x + a1, y + b1] : [a1, b1];
          const p = rel ? [x + a2, y + b2] : [a2, b2];
          if (!cur) startLine(x, y);
          quad(c1, p);
        }
      } else if (c === 'S' || c === 'T') {
        // 简化：把 S/T 视为直线到终点
        while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
          const a1 = number(); const b1 = number();
          if (c === 'S') { number(); number(); }
          lineTo(rel ? x + a1 : a1, rel ? y + b1 : b1);
        }
      } else if (c === 'Z') {
        if (cur) {
          cur.pts.push([sx, sy]);
          lines.push(cur);
          cur = null;
        }
        x = sx; y = sy;
      }
    } else {
      i += 1;
    }
  }
  if (cur && cur.pts.length > 1) lines.push(cur);
  return lines.map((l) => l.pts);
}

function parseSVG(fragments) {
  const polys = [];
  const strokes = [];
  fragments.forEach((frag) => {
    if (frag.startsWith('<circle')) {
      const cx = Number((frag.match(/cx="([-\d.]+)"/) || [0, 0])[1]);
      const cy = Number((frag.match(/cy="([-\d.]+)"/) || [0, 0])[1]);
      const r = Number((frag.match(/r="([-\d.]+)"/) || [0, 0])[1]);
      strokes.push(circlePts(cx, cy, r));
      return;
    }
    if (frag.startsWith('<rect')) {
      const x = Number((frag.match(/x="([-\d.]+)"/) || [0, 0])[1]);
      const y = Number((frag.match(/y="([-\d.]+)"/) || [0, 0])[1]);
      const w = Number((frag.match(/width="([-\d.]+)"/) || [0, 0])[1]);
      const h = Number((frag.match(/height="([-\d.]+)"/) || [0, 0])[1]);
      const rx = Number((frag.match(/rx="([-\d.]+)"/) || [0, 0])[1]);
      polys.push(roundRectPts(x, y, w, h, rx));
      return;
    }
    const m = frag.match(/d="([^"]+)"/);
    if (m) {
      pathToPolylines(m[1]).forEach((pts) => {
        const closed = pts.length > 3 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
        if (closed) polys.push(pts.slice(0, -1));
        else strokes.push(pts);
      });
    }
  });
  return { polys, strokes };
}

module.exports = { parseSVG, pathToPolylines };
