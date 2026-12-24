// Procedural furniture models for Wall Sketch.
// Every model is built in a local frame: x = width (centered), z = depth (back at -z, front at +z),
// y = up from the floor. They are rebuilt from (w, d, h) so they resize cleanly.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const WOOD_DARK = 0x4a3222;
const METAL = 0x9aa0a6;
const HANDLE = 0x2f3236;
const LINEN = 0xf3efe7;
const QUARTZ = 0xe9e7e2;

// preset name -> [model kind, options]
export const MODEL_FOR = {
  'Sofa': ['sofa', { seats: 3 }],
  'Loveseat': ['sofa', { seats: 2 }],
  'Armchair': ['sofa', { seats: 1 }],
  'Coffee table': ['table', { shelf: true }],
  'End table': ['table', { shelf: true }],
  'Dining table': ['table', {}],
  'Dining chair': ['chair', {}],
  'Dining set, 6 chairs': ['diningset', { chairs: 6 }],
  'Dining set, 4 chairs': ['diningset', { chairs: 4 }],
  'Round table 48"': ['roundtable', {}],
  'TV stand': ['cabinet', { rows: 1, cols: 3, doors: true }],
  'Dresser': ['cabinet', { rows: 3, cols: 2 }],
  'Nightstand': ['cabinet', { rows: 2, cols: 1 }],
  'Bookcase': ['bookcase', {}],
  'Rug 8×5': ['rug', {}],
  'Kitchen island': ['island', {}],
  'Fridge': ['fridge', {}],
  'Queen bed': ['bed', {}],
  'King bed': ['bed', {}],
  'Twin bed': ['bed', {}],
  'Desk': ['desk', {}],
  'Mirror 36×30': ['mirror', {}],
  'Mirror 60×36': ['mirror', {}],
  'Round mirror 30"': ['mirror', { round: true }],
  'Alcove tub 60×30': ['tub', { style: 'alcove' }],
  'Freestanding tub 66×32': ['tub', { style: 'free' }],
  'Modern pedestal tub 67×32': ['tub', { style: 'pedestal' }],
  'Clawfoot tub 60×30': ['tub', { style: 'claw' }],
  'Kitchen sink 33" double': ['sink', { bowls: 2 }],
  'Kitchen sink 30"': ['sink', { bowls: 1 }],
  'Vanity sink': ['sink', { bowls: 1, small: true }],
  'Vessel sink': ['sink', { vessel: true }],
  'Washer & dryer, side by side': ['laundry', { units: ['w', 'd'] }],
  'Washer & dryer, stacked': ['laundry', { units: ['w', 'd'], stack: true }],
  'Washer': ['laundry', { units: ['w'] }],
  'Dryer': ['laundry', { units: ['d'] }],
};

const clampPos = (v) => Math.max(v, 0.004);

function rbox(w, h, d, r = 0.03) {
  w = clampPos(w); h = clampPos(h); d = clampPos(d);
  const rad = Math.max(0.001, Math.min(r, Math.min(w, h, d) * 0.45));
  return new RoundedBoxGeometry(w, h, d, 3, rad);
}
const box = (w, h, d) => new THREE.BoxGeometry(clampPos(w), clampPos(h), clampPos(d));
const cyl = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, clampPos(h), 14);

// small deterministic random so bookshelves look the same every rebuild
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function buildModel(kind, opts, w, d, h, color) {
  const g = new THREE.Group();
  const mats = [];
  const M = (c, rough = 0.85, metal = 0) => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });
    mats.push(m);
    return m;
  };
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);

  switch (kind) {
    case 'sofa': {
      const fabric = M(color, 0.95), fabricDark = M(shade(color, 0.82), 0.95), wood = M(WOOD_DARK, 0.5);
      const legH = 0.07, arm = Math.min(0.2, w * 0.14), back = Math.min(0.2, d * 0.24);
      const baseH = Math.max(0.1, Math.min(0.22, h * 0.28));
      const seatTop = Math.min(h * 0.58, 0.5);
      const cushH = Math.max(0.06, seatTop - legH - baseH);
      const armH = Math.max(0.15, Math.min(h, seatTop + 0.2) - legH);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.022, 0.016, legH), wood, sx * (w / 2 - 0.07), legH / 2, sz * (d / 2 - 0.07));
      add(rbox(w, baseH, d, 0.03), fabricDark, 0, legH + baseH / 2, 0);
      for (const sx of [-1, 1]) add(rbox(arm, armH, d, 0.06), fabric, sx * (w / 2 - arm / 2), legH + armH / 2, 0);
      const backH = Math.max(0.1, h - legH - baseH);
      add(rbox(w - 2 * arm + 0.02, backH, back, 0.05), fabricDark, 0, legH + baseH + backH / 2, -d / 2 + back / 2);
      const inner = Math.max(0.2, w - 2 * arm);
      const n = opts.seats || Math.max(1, Math.round(inner / 0.65));
      const cw = inner / n;
      const bcH = Math.max(0.1, (h - seatTop) * 0.78), bcD = Math.min(0.16, (d - back) * 0.3);
      const seatD = Math.max(0.1, d - back - bcD);
      for (let i = 0; i < n; i++) {
        const x = -inner / 2 + cw * (i + 0.5);
        add(rbox(cw - 0.014, cushH, seatD, 0.05), fabric, x, legH + baseH + cushH / 2, d / 2 - seatD / 2);
        add(rbox(cw - 0.02, bcH, bcD, 0.06), fabric, x, legH + baseH + cushH + bcH / 2 - 0.01, -d / 2 + back + bcD / 2);
      }
      break;
    }
    case 'bed': {
      const fabric = M(color, 0.95), head = M(shade(color, 0.8), 0.95), wood = M(WOOD_DARK, 0.55), linen = M(LINEN, 0.95);
      const legH = 0.08, frameH = Math.max(0.08, h * 0.3), mattH = Math.max(0.1, h - legH - frameH);
      const top = legH + frameH + mattH;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.06, legH, 0.06), wood, sx * (w / 2 - 0.05), legH / 2, sz * (d / 2 - 0.05));
      add(rbox(w, frameH, d, 0.02), wood, 0, legH + frameH / 2, 0);
      add(rbox(w - 0.04, mattH, d - 0.08, 0.06), linen, 0, legH + frameH + mattH / 2, 0.02);
      // duvet over the front two-thirds, with a folded edge
      const duvD = (d - 0.08) * 0.66;
      add(rbox(w - 0.01, 0.05, duvD, 0.025), fabric, 0, top + 0.015, d / 2 - 0.04 - duvD / 2 + 0.02);
      add(rbox(w - 0.01, 0.06, 0.14, 0.03), fabric, 0, top + 0.03, d / 2 - 0.04 - duvD + 0.08);
      // pillows
      const np = w > 1.7 ? 3 : w > 1.2 ? 2 : 1;
      const pw = Math.min(0.68, (w - 0.12) / np - 0.03);
      for (let i = 0; i < np; i++) {
        const x = -((np - 1) * (pw + 0.03)) / 2 + i * (pw + 0.03);
        add(rbox(pw, 0.12, 0.38, 0.06), linen, x, top + 0.06, -d / 2 + 0.1 + 0.19);
      }
      // headboard rises above the mattress
      const hbH = h + 0.55;
      add(rbox(w + 0.04, hbH, 0.07, 0.03), head, 0, hbH / 2, -d / 2 + 0.035);
      break;
    }
    case 'table': {
      const top = M(color, 0.55), legM = M(shade(color, 0.7), 0.6);
      const topT = Math.min(0.04, h * 0.15), leg = Math.max(0.03, Math.min(0.06, Math.min(w, d) * 0.12)), inset = leg * 0.6;
      add(rbox(w, topT, d, 0.008), top, 0, h - topT / 2, 0);
      const lx = w / 2 - inset - leg / 2, lz = d / 2 - inset - leg / 2, legH = h - topT;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(leg, legH, leg), legM, sx * lx, legH / 2, sz * lz);
      if (h > 0.5) {   // apron under the top
        add(box(2 * lx, 0.07, 0.02), legM, 0, h - topT - 0.035, lz);
        add(box(2 * lx, 0.07, 0.02), legM, 0, h - topT - 0.035, -lz);
        add(box(0.02, 0.07, 2 * lz), legM, lx, h - topT - 0.035, 0);
        add(box(0.02, 0.07, 2 * lz), legM, -lx, h - topT - 0.035, 0);
      }
      if (opts.shelf) add(box(2 * lx, 0.02, 2 * lz), top, 0, Math.max(0.06, h * 0.22), 0);
      break;
    }
    case 'chair': {
      const wood = M(color, 0.55), seatM = M(shade(color, 0.85), 0.9);
      const seatH = Math.min(0.46, h * 0.5), leg = 0.035;
      const lx = w / 2 - leg / 2 - 0.01, lz = d / 2 - leg / 2 - 0.01;
      for (const sx of [-1, 1]) add(box(leg, seatH, leg), wood, sx * lx, seatH / 2, lz);           // front legs
      for (const sx of [-1, 1]) add(box(leg, h, leg), wood, sx * lx, h / 2, -lz);                   // back legs go up as posts
      add(rbox(w, 0.05, d, 0.015), seatM, 0, seatH, 0);
      const backH = Math.max(0.08, (h - seatH) * 0.4);
      add(rbox(w - 0.02, backH, 0.025, 0.01), wood, 0, h - backH / 2 - 0.02, -lz);
      add(box(w - 0.06, 0.03, 0.02), wood, 0, seatH + (h - seatH) * 0.35, -lz);
      break;
    }
    // a dining table with chairs around it: (w, d) is the whole set, chairs pulled in; h is the chairs' height
    case 'diningset': {
      const CW = 0.46, CD = 0.5, tuck = 0.14, tableH = Math.min(0.76, h * 0.84);
      const tw = Math.max(0.6, w - (opts.chairs > 4 ? 2 * (CD - tuck) : 0)), td = Math.max(0.6, d - 2 * (CD - tuck));
      const put = (sub, x, z, rot) => { sub.group.position.set(x, 0, z); sub.group.rotation.y = rot; g.add(sub.group); mats.push(...sub.mats); };
      put(buildModel('table', {}, tw, td, tableH, color), 0, 0, 0);
      const side = opts.chairs > 4 ? (opts.chairs - 2) / 2 : opts.chairs / 2;
      for (let i = 0; i < side; i++) {
        const x = -tw / 2 + tw * (i + 0.5) / side, z = td / 2 + CD / 2 - tuck;
        put(buildModel('chair', {}, CW, CD, h, color), x, -z, 0);         // far side, facing the table
        put(buildModel('chair', {}, CW, CD, h, color), x, z, Math.PI);    // near side
      }
      if (opts.chairs > 4) for (const sx of [-1, 1]) put(buildModel('chair', {}, CW, CD, h, color), sx * (tw / 2 + CD / 2 - tuck), 0, sx * Math.PI / 2);
      break;
    }
    case 'roundtable': {
      const top = M(color, 0.55), base = M(shade(color, 0.7), 0.6), r = Math.min(w, d) / 2, topT = 0.04;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, topT, 48), top); disc.position.y = h - topT / 2; g.add(disc);
      add(cyl(0.06, 0.07, h - topT), base, 0, (h - topT) / 2, 0);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.5, 0.04, 32), base); foot.position.y = 0.02; g.add(foot);
      break;
    }
    case 'cabinet': {
      const body = M(color, 0.6), front = M(shade(color, 1.06), 0.55), metal = M(METAL, 0.35, 0.7), wood = M(WOOD_DARK, 0.5);
      const legH = 0.06, bodyH = Math.max(0.05, h - legH);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.04, legH, 0.04), wood, sx * (w / 2 - 0.05), legH / 2, sz * (d / 2 - 0.05));
      add(rbox(w, bodyH, d, 0.01), body, 0, legH + bodyH / 2, 0);
      const rows = opts.rows || 2, cols = opts.cols || 1, gap = 0.012;
      const fw = (w - 0.04) / cols, fh = (bodyH - 0.04) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = -w / 2 + 0.02 + fw * (c + 0.5), y = legH + 0.02 + fh * (r + 0.5);
        add(box(fw - gap, fh - gap, 0.018), front, x, y, d / 2 + 0.008);
        if (opts.doors) add(box(0.015, Math.min(0.12, fh * 0.4), 0.02), metal, x + (c % 2 ? -1 : 1) * (fw / 2 - 0.04), y, d / 2 + 0.025);
        else add(box(Math.min(0.14, fw * 0.32), 0.016, 0.02), metal, x, y + fh * 0.18, d / 2 + 0.025);
      }
      break;
    }
    case 'bookcase': {
      const wood = M(color, 0.6), back = M(shade(color, 0.8), 0.7);
      const t = 0.02;
      add(box(t, h, d), wood, -w / 2 + t / 2, h / 2, 0);
      add(box(t, h, d), wood, w / 2 - t / 2, h / 2, 0);
      add(box(w, t, d), wood, 0, h - t / 2, 0);
      add(box(w, 0.06, d), wood, 0, 0.03, 0);
      add(box(w - 2 * t, h - 0.08, 0.008), back, 0, h / 2, -d / 2 + 0.004);
      const n = Math.max(2, Math.round(h / 0.34));
      const gapH = (h - 0.06 - t) / n;
      const rand = rng(Math.round(w * 1000 + h * 7));
      const bookColors = [0x7a2e2e, 0x2e4a7a, 0x3e6b4a, 0xc9a36b, 0x5b4a7a, 0xd8d0c0, 0x2f2f2f, 0xa05a2c];
      const bookMats = bookColors.map(c => M(c, 0.8));
      for (let i = 0; i < n; i++) {
        const y0 = 0.06 + gapH * i;
        if (i > 0) add(box(w - 2 * t, t, d - 0.01), wood, 0, y0, 0.005);
        // a row of books on most shelves
        if (rand() < 0.8) {
          let x = -w / 2 + t + 0.01 + rand() * 0.08;
          const end = w / 2 - t - 0.02 - rand() * 0.15;
          while (x < end) {
            const bw = 0.018 + rand() * 0.03, bh = Math.min(gapH - 0.04, 0.16 + rand() * 0.12);
            if (bh < 0.05) break;
            add(box(bw, bh, Math.min(d - 0.04, 0.16 + rand() * 0.05)), bookMats[Math.floor(rand() * bookMats.length)], x + bw / 2, y0 + t / 2 + bh / 2, 0.01);
            x += bw + 0.002;
          }
        }
      }
      break;
    }
    case 'rug': {
      const inner = M(color, 1), border = M(shade(color, 0.6), 1);
      const t = Math.max(0.008, h);
      add(box(w, t, d), border, 0, t / 2, 0);
      add(box(Math.max(0.05, w - 0.16), t + 0.002, Math.max(0.05, d - 0.16)), inner, 0, t / 2 + 0.001, 0);
      break;
    }
    case 'fridge': {
      const body = M(color, 0.3, 0.55), door = M(shade(color, 1.04), 0.28, 0.55), handle = M(HANDLE, 0.4, 0.6);
      add(rbox(w, h, d - 0.04, 0.02), body, 0, h / 2, -0.02);
      const split = h * 0.32;
      const dw = (w - 0.02) / 2 - 0.004;
      for (const sx of [-1, 1]) {
        add(rbox(dw, h - split - 0.02, 0.04, 0.01), door, sx * (dw / 2 + 0.004), split + (h - split) / 2, d / 2 - 0.02);
        add(cyl(0.012, 0.012, Math.min(0.6, (h - split) * 0.5)), handle, sx * 0.04, split + (h - split) * 0.55, d / 2 + 0.03);
      }
      add(rbox(w - 0.02, split - 0.03, 0.04, 0.01), door, 0, split / 2, d / 2 - 0.02);
      const bar = add(cyl(0.012, 0.012, Math.min(0.6, w * 0.6)), handle, 0, split - 0.08, d / 2 + 0.03);
      bar.rotation.z = Math.PI / 2;
      break;
    }
    case 'island': {
      const base = M(color, 0.6), front = M(shade(color, 1.05), 0.55), top = M(QUARTZ, 0.3), toe = M(0x222222, 0.9), metal = M(METAL, 0.35, 0.7);
      const topT = 0.04, toeH = 0.1, overhang = Math.min(0.28, d * 0.28);
      const bd = Math.max(0.2, d - overhang), bh = Math.max(0.1, h - topT - toeH);
      add(box(w - 0.06, toeH, bd - 0.08), toe, 0, toeH / 2, -d / 2 + bd / 2);
      add(box(w - 0.02, bh, bd), base, 0, toeH + bh / 2, -d / 2 + bd / 2);
      add(rbox(w, topT, d, 0.006), top, 0, h - topT / 2, 0);
      const cols = Math.max(2, Math.round(w / 0.55));
      const fw = (w - 0.04) / cols;
      for (let c = 0; c < cols; c++) {
        const x = -w / 2 + 0.02 + fw * (c + 0.5);
        add(box(fw - 0.012, bh - 0.03, 0.018), front, x, toeH + bh / 2, -d / 2 - 0.006);
        add(box(Math.min(0.14, fw * 0.3), 0.016, 0.02), metal, x, toeH + bh - 0.08, -d / 2 - 0.02);
      }
      break;
    }
    case 'desk': {
      const top = M(color, 0.55), body = M(shade(color, 0.88), 0.6), metal = M(METAL, 0.35, 0.7);
      const topT = 0.035, legH = h - topT;
      add(rbox(w, topT, d, 0.006), top, 0, h - topT / 2, 0);
      const pedW = Math.min(0.42, w * 0.35);
      add(box(pedW, legH, d - 0.04), body, -w / 2 + pedW / 2 + 0.01, legH / 2, 0);
      const dh = (legH - 0.04) / 3;
      for (let r = 0; r < 3; r++) {
        const y = 0.02 + dh * (r + 0.5);
        add(box(pedW - 0.03, dh - 0.012, 0.018), top, -w / 2 + pedW / 2 + 0.01, y, d / 2 - 0.01);
        add(box(Math.min(0.12, pedW * 0.3), 0.014, 0.02), metal, -w / 2 + pedW / 2 + 0.01, y + dh * 0.2, d / 2 + 0.005);
      }
      for (const sz of [-1, 1]) add(box(0.05, legH, 0.05), body, w / 2 - 0.05, legH / 2, sz * (d / 2 - 0.05));
      add(box(w - pedW - 0.1, 0.05, 0.02), body, pedW / 2 - 0.02, h - topT - 0.025, -d / 2 + 0.04);
      break;
    }
    case 'mirror': {
      // hung on a wall: the back against it (-z), the glass facing out; h is the mirror's own height
      const frame = M(color, 0.5, 0.3), glass = M(0xe4edf2, 0.1, 0.35);
      glass.emissive = new THREE.Color(0x8fa3ae);
      const t = Math.max(0.01, d);
      if (opts.round) {
        const r = Math.min(w, h) / 2;
        const f = add(cyl(r, r, t), frame, 0, h / 2, 0); f.rotation.x = Math.PI / 2;
        const gl = add(cyl(r - 0.02, r - 0.02, 0.004), glass, 0, h / 2, t / 2 + 0.002); gl.rotation.x = Math.PI / 2;
      } else {
        add(box(w, h, t), frame, 0, h / 2, 0);
        add(box(w - 0.04, h - 0.04, 0.004), glass, 0, h / 2, t / 2 + 0.002);
      }
      break;
    }
    case 'tub': {
      // a bathtub: alcove (apron box), freestanding oval, modern pedestal (oval on a slim recessed plinth), clawfoot
      const shell = M(color, 0.25, 0.05), inner = M(0xdde9ee, 0.15, 0.05), metal = M(0xc9ccd0, 0.25, 0.85);
      const oval = (rx, rz, y0, hh, k = 0.92, mat = shell) => { const m = add(new THREE.CylinderGeometry(1, k, clampPos(hh), 40), mat, 0, y0 + hh / 2, 0); m.scale.set(rx, 1, rz); return m; };
      const basin = (rx, rz, y) => { const m = add(new THREE.CylinderGeometry(1, 1, 0.006, 40), inner, 0, y, 0); m.scale.set(rx, 1, rz); return m; };
      if (opts.style === 'alcove') {
        add(rbox(w, h, d, 0.02), shell, 0, h / 2, 0);
        basin(w / 2 - 0.09, d / 2 - 0.08, h + 0.001);
        add(cyl(0.02, 0.02, 0.12), metal, -w / 2 + 0.12, h + 0.1, -d / 2 + 0.05).rotation.x = Math.PI / 2;
      } else if (opts.style === 'pedestal') {
        const ph = Math.min(0.14, h * 0.24);
        oval(w / 2 * 0.5, d / 2 * 0.5, 0, ph, 1, M(shade(color, 0.8), 0.35));
        oval(w / 2, d / 2, ph, h - ph, 0.62);
        basin(w / 2 - 0.05, d / 2 - 0.05, h + 0.001);
        add(cyl(0.015, 0.02, h + 0.25), metal, w / 2 + 0.14, (h + 0.25) / 2, 0);
      } else if (opts.style === 'claw') {
        const fh = Math.min(0.15, h * 0.25);
        oval(w / 2, d / 2, fh, h - fh, 0.85);
        const lip = add(new THREE.TorusGeometry(1, 0.03, 8, 40), shell, 0, h, 0); lip.rotation.x = Math.PI / 2; lip.scale.set(w / 2, d / 2, 1);
        basin(w / 2 - 0.05, d / 2 - 0.05, h + 0.001);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.SphereGeometry(0.045, 12, 8), metal, sx * w * 0.32, fh * 0.45, sz * d * 0.28);
      } else {
        oval(w / 2, d / 2, 0, h, 0.95);
        basin(w / 2 - 0.05, d / 2 - 0.05, h + 0.001);
        add(cyl(0.015, 0.02, h + 0.25), metal, w / 2 + 0.14, (h + 0.25) / 2, 0);
      }
      break;
    }
    case 'sink': {
      // sits on a countertop (y = 0 is the counter's top): a basin set into it, or a vessel bowl on it, and a faucet behind
      const steel = M(0xbfc4c9, 0.3, 0.8), dark = M(opts.small ? 0xd9dee2 : 0x6d747b, 0.4, opts.small ? 0.05 : 0.6), bowl = M(0xf4f4f2, 0.2);
      const faucet = (x, z, tall) => {
        const fh = tall ? 0.34 : 0.26;
        add(cyl(0.016, 0.022, fh), steel, x, fh / 2, z);
        const arm = add(cyl(0.012, 0.012, 0.16), steel, x, fh - 0.01, z + 0.08); arm.rotation.x = Math.PI / 2;
      };
      if (opts.vessel) {
        const r = Math.min(w, d) / 2 - 0.01;
        const b = add(new THREE.CylinderGeometry(r, r * 0.55, 0.14, 32), bowl, 0, 0.07, 0.02);
        add(new THREE.CylinderGeometry(r - 0.012, r - 0.012, 0.004, 32), M(0xd5dde2, 0.15), 0, 0.141, 0.02);
        faucet(0, -d / 2 + 0.03, true);
      } else {
        const n = opts.bowls || 1, gap = 0.05, bw = (w - 0.06 - gap * (n - 1)) / n, bd = d - 0.12;
        const rim = opts.small ? bowl : steel;
        add(box(w, 0.006, d - 0.04), rim, 0, 0.003, 0.02);
        for (let i = 0; i < n; i++) {
          const x = -w / 2 + 0.03 + bw / 2 + i * (bw + gap);
          const m = add(rbox(bw, 0.004, bd, 0.002), dark, x, 0.007, 0.04);
          add(cyl(0.022, 0.022, 0.003), steel, x, 0.01, 0.04 + bd * 0.15);
        }
        faucet(0, -d / 2 + 0.03, !opts.small);
      }
      break;
    }
    case 'laundry': {
      // front-load washer / dryer units, side by side or stacked (dryer on top); front at +z
      const body = M(color, 0.35, 0.15), panel = M(shade(color, 0.92), 0.4, 0.15), ring = M(0xb8bdc2, 0.3, 0.8);
      const glass = M(0x5c6870, 0.1, 0.3), knob = M(0x8f959b, 0.35, 0.7), screen = M(0x1d2a33, 0.3);
      const units = opts.units || ['w'], n = units.length;
      const uw = opts.stack ? w : (w - 0.02 * (n - 1)) / n, uh = opts.stack ? (h - 0.01) / n : h;
      units.forEach((kind, i) => {
        const x = opts.stack ? 0 : -w / 2 + uw / 2 + i * (uw + 0.02), y0 = opts.stack ? i * (uh + 0.01) : 0;
        add(rbox(uw, uh, d, 0.02), body, x, y0 + uh / 2, 0);
        const ph = Math.min(0.14, uh * 0.16);   // control strip along the top front
        add(box(uw - 0.02, ph, 0.012), panel, x, y0 + uh - ph / 2 - 0.01, d / 2 + 0.002);
        const k = add(cyl(0.028, 0.028, 0.025), knob, x - uw * 0.28, y0 + uh - ph / 2 - 0.01, d / 2 + 0.012); k.rotation.x = Math.PI / 2;
        add(box(uw * 0.3, ph * 0.45, 0.006), screen, x + uw * 0.12, y0 + uh - ph / 2 - 0.01, d / 2 + 0.009);
        // the round door: a chrome ring, tinted glass on the washer, solid on the dryer
        const r = Math.min(uw * 0.36, (uh - ph) * 0.36), cy = y0 + (uh - ph) * 0.5;
        const rg = add(new THREE.TorusGeometry(r, 0.022, 10, 36), ring, x, cy, d / 2 + 0.015);
        const disc = add(cyl(r - 0.01, r - 0.01, 0.01), kind === 'w' ? glass : panel, x, cy, d / 2 + 0.008); disc.rotation.x = Math.PI / 2;
      });
      break;
    }
    default: {
      add(box(w, h, d), M(color), 0, h / 2, 0);
    }
  }
  return { group: g, mats };
}
