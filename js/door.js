// Eshik hisob-kitobi va chizmasi (SVG). Hamma o'lchamlar mm da.
(function () {
  const C = window.MADEIRA_CONFIG;

  function calc(p, prices) {
    const R = C.rules, out = { warn: [], missing: [] };
    const w = +p.w, h = +p.h, wall = +p.wall, leaves = +p.leaves || 1;
    out.frameW = w - 2 * R.mountGap;
    out.frameH = h - R.mountGap;
    const inner = out.frameW - 2 * R.frameWidth - 2 * R.leafGapSide;
    out.leafW = leaves === 2 ? Math.round((inner - R.leafGapSide) / 2) : Math.round(inner);
    out.leafH = Math.round(out.frameH - R.frameWidth - R.leafGapTop - R.leafGapFloor);
    out.nalW = out.frameW + 2 * (R.nalichnikWidth - R.nalichnikOverlap);
    out.nalH = out.frameH + R.nalichnikWidth - R.nalichnikOverlap;
    out.dobor = Math.max(0, wall - R.frameDepth);
    out.doborLen = out.dobor > 0 ? (2 * h + w) / 1000 : 0;
    out.area = w * h / 1e6;

    if (leaves === 1 && (w < R.minW || w > R.maxW)) out.warn.push(`Bir tabaqali eshik uchun proyom eni ${R.minW}–${R.maxW} mm bo'lishi kerak. Kengroq bo'lsa, ikki tabaqalini tanlang.`);
    if (leaves === 2 && (w < R.minW2 || w > R.maxW2)) out.warn.push(`Ikki tabaqali eshik uchun proyom eni ${R.minW2}–${R.maxW2} mm.`);
    if (h < R.minH || h > R.maxH) out.warn.push(`Proyom balandligi ${R.minH}–${R.maxH} mm oralig'ida bo'lishi kerak.`);
    if (wall < 50 || wall > 500) out.warn.push("Devor qalinligini tekshiring (odatda 80–250 mm).");
    out.nonStd = leaves === 1 && (!R.stdW.some(s => Math.abs(s - out.leafW) <= 10) || Math.abs(out.leafH - R.stdH) > 10);
    if (out.nonStd) out.warn.push(`Nostandart o'lcham: polotno ${out.leafW}×${out.leafH} mm. Standart: ${R.stdW.join('/')}×${R.stdH}. Ustama qo'shiladi.`);

    // Narx ($, 1 eshik). So'mdagi furnitura va xizmatlar prays kursi bilan $ ga o'tkaziladi.
    const P = prices, qty = Math.max(1, +p.qty || 1), rate = P.rate || 13000;
    const orex = /Orex$/.test(p.finish || '');
    const lines = [];   // [nomi, $] — narx tarkibi
    const add = (name, usd) => { if (usd === null || usd === undefined || isNaN(usd)) out.missing.push(name); else if (usd > 0) lines.push([name, usd]); };
    const tbl = (P.door || {})[p.col];
    const pair = tbl && tbl[p.finish];
    if (!pair || pair[p.glass ? 1 : 0] == null) {
      out.priceUsd = null;
      out.missing.unshift(tbl ? 'bu qoplama uchun narx' : 'kolleksiya narxi');
    } else {
      const perM2 = pair[p.glass ? 1 : 0];
      add(`Eshik (${p.glass ? 'ДО' : 'ДГ'}), ${out.area.toFixed(2)} kv.m × ${perM2}$`, out.area * perM2 * (out.nonStd ? 1 + (P.nonStandardPct || 0) / 100 : 1));
      if (p.glass) out.missing.push(`oyna (${P.glassM2}$/kv.m, maydoni modelga qarab)`);
      if (+p.nal > 0) {
        const nt = (orex ? P.nalichnikOrex : P.nalichnik) || {}, per = nt[p.nalType];
        const pm = (2 * out.nalH + out.nalW) / 1000 * +p.nal;
        out.nalLen = pm;
        add(`Nalichnik ${p.nalType}, ${pm.toFixed(2)} p.m`, per == null ? null : per * pm);
      }
      if (out.dobor > 0 && p.dobor) {
        const m2 = out.doborLen * out.dobor / 1000;
        add(`Obshivka (dobor), ${m2.toFixed(2)} kv.m`, m2 * (orex ? P.obshivkaOrexM2 : P.obshivkaM2));
      }
      if (p.lock) add(`Qulf ${p.lock}`, (P.locks || {})[p.lock] / rate);
      if (p.hinge) add(`Naves ${p.hinge} × ${leaves * (P.hingesPerLeaf || 3)}`, (P.hinges || {})[p.hinge] * leaves * (P.hingesPerLeaf || 3) / rate);
      if (leaves === 2 && P.shpingalet) add('Shpingalet', P.shpingalet / rate);
      if (p.install) {
        add("O'rnatish", ((P.install || {})[leaves]) / rate);
        if (out.dobor > 0 && p.dobor) add("Dobor o'rnatish", P.installDobor / rate);
      }
      const one = lines.reduce((s, l) => s + l[1], 0);
      out.lines = lines;
      out.rate = rate;
      out.priceUsdOne = one;
      out.priceUsd = one * qty * (1 - (+p.discount || 0) / 100);
    }
    return out;
  }

  // ---------- chizma ----------
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function dim(x1, y1, x2, y2, label, off, vertical) {
    // o'lcham chizig'i: nuqtalar orasida, off masofada
    const s = 'stroke="#555" stroke-width="1"';
    if (!vertical) {
      const y = y1 + off;
      return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x1}" y2="${y + (off > 0 ? 6 : -6)}" ${s}/><line x1="${x2}" y1="${y2}" x2="${x2}" y2="${y + (off > 0 ? 6 : -6)}" ${s}/>` +
        `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" ${s} marker-start="url(#ar)" marker-end="url(#ar)"/>` +
        `<text x="${(x1 + x2) / 2}" y="${y - 5}" text-anchor="middle">${label}</text></g>`;
    }
    const x = x1 + off;
    return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x + (off > 0 ? 6 : -6)}" y2="${y1}" ${s}/><line x1="${x2}" y1="${y2}" x2="${x + (off > 0 ? 6 : -6)}" y2="${y2}" ${s}/>` +
      `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" ${s} marker-start="url(#ar)" marker-end="url(#ar)"/>` +
      `<text x="${x - 6}" y="${(y1 + y2) / 2}" text-anchor="middle" transform="rotate(-90 ${x - 6} ${(y1 + y2) / 2})">${label}</text></g>`;
  }

  function leafDecor(x, y, lw, lh, col, color, glass) {
    const dark = shade(color, -0.35), light = shade(color, 0.18), gold = '#c9a24a';
    const m = Math.max(10, lw * 0.13);
    let g = '';
    if (col === 'H') {
      [0.3, 0.55, 0.8].forEach(t => { g += `<line x1="${x + 6}" y1="${y + lh * t}" x2="${x + lw - 6}" y2="${y + lh * t}" stroke="${dark}" stroke-width="1.2"/>`; });
      if (glass) g += `<rect x="${x + lw * 0.42}" y="${y + lh * 0.08}" width="${lw * 0.16}" height="${lh * 0.62}" fill="url(#glass)" stroke="${dark}"/>`;
      return g;
    }
    const topH = lh * 0.52, botY = y + m + topH + m * 0.8, botH = lh - (botY - y) - m;
    const arch = col === 'P' || col === 'S';
    const panel = (px, py, pw, ph, isGlass, archTop) => {
      const r = archTop ? Math.min(pw / 2, ph * 0.18) : 0;
      const d = archTop
        ? `M${px} ${py + r} Q${px + pw / 2} ${py - r * 0.6} ${px + pw} ${py + r} L${px + pw} ${py + ph} L${px} ${py + ph} Z`
        : `M${px} ${py} H${px + pw} V${py + ph} H${px} Z`;
      let s = `<path d="${d}" fill="${isGlass ? 'url(#glass)' : light}" stroke="${dark}" stroke-width="1.5"/>`;
      if (!isGlass) {
        const i = Math.min(pw, ph) * 0.1;
        s += `<rect x="${px + i}" y="${py + i + r}" width="${pw - 2 * i}" height="${ph - 2 * i - r}" fill="none" stroke="${dark}" stroke-opacity=".5"/>`;
      }
      if (col === 'S') s += `<path d="${d}" fill="none" stroke="${gold}" stroke-width="1" transform="translate(${pw * 0.04} ${ph * 0.03}) scale(.92)" transform-origin="${px + pw / 2} ${py + ph / 2}"/>`;
      return s;
    };
    g += panel(x + m, y + m, lw - 2 * m, topH, glass, arch);
    g += panel(x + m, botY, lw - 2 * m, botH, false, false);
    if (col === 'S') g += `<circle cx="${x + lw / 2}" cy="${y + m + topH + m * 0.4}" r="${m * 0.28}" fill="${gold}"/>`;
    return g;
  }

  // Spec'siz foto uchun: tanlangan rangga o'tkazuvchi SVG filtr (yorqinlik saqlanadi; asl yorqinlik — js/door-colors.js)
  function tintFilter(code, hex) {
    const ref = (window.DOOR_COLORS || {})[code], L = h => { const n = parseInt(h.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
    const l0 = Math.max(0.08, /^#[0-9a-f]{6}$/i.test(ref || '') ? L(ref) : 0.35), n = parseInt(hex.slice(1), 16);
    const ctr = L(hex) > 0.6 ? 0.45 : 0.7;   // yangi = rang × (1 + ctr·(L/L0 − 1)) — och rangda kontrast yumshoqroq
    const row = c => { const t = c / 255, f = t * ctr / l0; return `${(0.2126 * f).toFixed(4)} ${(0.7152 * f).toFixed(4)} ${(0.0722 * f).toFixed(4)} 0 ${(t * (1 - ctr)).toFixed(4)}`; };
    return `<filter id="tint-${code}-${hex.slice(1)}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${row(n >> 16)} ${row((n >> 8) & 255)} ${row(n & 255)} 0 0 0 1 0"/></filter>`;
  }
  // Spec'li model: nalichnik (profilli), karniz, tagliklar, korobka va koddan chizilgan polotno(lar) — hammasi tanlangan rangda
  function specDoor(p, r, spec, color, X, Y, top, h, k) {
    const R = C.rules, leaves = +p.leaves || 1, DS = window.DoorSpec;
    const classic = spec.kz ? spec.kz !== 'none' : p.col !== 'H', gold = spec.kz ? spec.kz === 'gold' : p.col === 'S';
    let s = `<defs><linearGradient id="nalG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(color, -0.35)}"/><stop offset=".25" stop-color="${shade(color, 0.12)}"/><stop offset=".55" stop-color="${shade(color, -0.08)}"/><stop offset="1" stop-color="${shade(color, -0.3)}"/></linearGradient>` +
      `<linearGradient id="nalGh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(color, -0.35)}"/><stop offset=".25" stop-color="${shade(color, 0.12)}"/><stop offset=".55" stop-color="${shade(color, -0.08)}"/><stop offset="1" stop-color="${shade(color, -0.3)}"/></linearGradient></defs>`;
    const fy = top + R.mountGap, frameBot = fy + r.frameH;
    if (+p.nal > 0) {
      const nw = (r.nalW - r.frameW) / 2, ny = frameBot - r.nalH, plH = classic ? 160 : 0;
      // yon ustunlar (ichki chet chapda/o'ngda turli tomonga qaragan gradient) va tepa bo'lak
      s += `<rect x="${X(-r.nalW / 2)}" y="${Y(ny)}" width="${nw * k}" height="${(r.nalH - plH) * k}" fill="url(#nalG)" stroke="#222" stroke-width=".6"/>`;
      s += `<g transform="translate(${X(r.nalW / 2) + X(-r.nalW / 2)} 0) scale(-1 1)"><rect x="${X(-r.nalW / 2)}" y="${Y(ny)}" width="${nw * k}" height="${(r.nalH - plH) * k}" fill="url(#nalG)" stroke="#222" stroke-width=".6"/></g>`;
      s += `<path d="M${X(-r.nalW / 2)} ${Y(ny)}H${X(r.nalW / 2)}L${X(r.nalW / 2 - nw)} ${Y(ny + nw)}H${X(-r.nalW / 2 + nw)}Z" fill="url(#nalGh)" stroke="#222" stroke-width=".6"/>`;
      if (classic) {
        [-1, 1].forEach(sg => { const x0 = sg < 0 ? -r.nalW / 2 - 6 : r.nalW / 2 - nw - 6; s += `<rect x="${X(x0)}" y="${Y(frameBot - plH)}" width="${(nw + 12) * k}" height="${plH * k}" fill="${shade(color, -0.22)}" stroke="#222" stroke-width=".6"/><rect x="${X(x0 + 14)}" y="${Y(frameBot - plH + 14)}" width="${(nw - 16) * k}" height="${(plH - 28) * k}" fill="none" stroke="${shade(color, 0.15)}" stroke-opacity=".6"/>`; });
        const KW = r.nalW + 30, kx = -KW / 2, ky = ny - 75;
        s += `<rect x="${X(kx)}" y="${Y(ky)}" width="${KW * k}" height="${75 * k}" fill="${shade(color, -0.05)}" stroke="#222" stroke-width=".6"/>`;
        if (gold) s += `<rect x="${X(kx + 30)}" y="${Y(ky + 34)}" width="${(KW - 60) * k}" height="${8 * k}" fill="#c9a24a"/>`;
        s += `<path d="M${X(kx)} ${Y(ky)}L${X(kx - 20)} ${Y(ky - 50)}H${X(-kx + 20)}L${X(-kx)} ${Y(ky)}Z" fill="url(#nalGh)" stroke="#222" stroke-width=".6"/>`;
        s += `<rect x="${X(kx - 60)}" y="${Y(ky - 68)}" width="${(KW + 120) * k}" height="${18 * k}" fill="${shade(color, -0.25)}" stroke="#222" stroke-width=".6"/>`;
      }
    }
    s += `<rect x="${X(-r.frameW / 2)}" y="${Y(fy)}" width="${r.frameW * k}" height="${r.frameH * k}" fill="${shade(color, -0.25)}" stroke="#222"/>`;
    const ly = fy + R.frameWidth + R.leafGapTop, handleRight = p.hingeSide === 'chap', modern = p.col === 'H';
    for (let i = 0; i < leaves; i++) {
      const lx = leaves === 1 ? -r.leafW / 2 : (i === 0 ? -r.leafW - R.leafGapSide / 2 : R.leafGapSide / 2);
      const x = X(lx), y = Y(ly), lw = r.leafW * k, lh = r.leafH * k;
      const hr = leaves === 1 ? handleRight : i === 0;   // spec'da ruchka chapda — o'ngda bo'lsa ko'zgu
      s += `<g transform="translate(${x} ${y})">${DS.svg(spec, { w: lw, h: lh, color, glass: !!p.glass, mirror: hr })}</g>`;
      const hx = hr ? x + lw - lw * 0.08 : x + lw * 0.08, hy = y + lh * 0.52, hc = modern ? '#2a2a2a' : '#c9a24a', hs = modern ? '#000' : '#6d5420';
      s += modern ? `<rect x="${hx - 3}" y="${hy - 3}" width="6" height="6" fill="${hc}"/>` : `<circle cx="${hx}" cy="${hy}" r="3.4" fill="${hc}" stroke="${hs}" stroke-width=".6"/>`;
      s += `<line x1="${hx}" y1="${hy}" x2="${hx + (hr ? -1 : 1) * 15}" y2="${hy}" stroke="${hc}" stroke-width="3.2" stroke-linecap="round"/>`;
      s += `<circle cx="${hx}" cy="${hy + 12}" r="2" fill="${hc}" stroke="${hs}" stroke-width=".5"/>`;
      const nx = hr ? x + 1 : x + lw - 4;
      [0.1, 0.5, 0.88].forEach(t => { s += `<rect x="${nx}" y="${y + lh * t}" width="3" height="11" fill="#999"/>`; });
    }
    return s;
  }

  function svg(p, r) {
    let tintDef = '';
    const color = (C.colors.find(c => c.id === p.color) || C.colors[0]).hex;
    const leaves = +p.leaves || 1;
    const W = Math.max(r.nalW, +p.w + 200), H = r.nalH + 120;
    const k = Math.min(420 / W, 560 / H);           // mm -> px
    const ox = 90, oy = 50;
    const cx = ox + 420 / 2;                          // markaz
    const X = mm => cx + mm * k, Y = mm => oy + mm * k;   // X: markazdan, Y: tepadan (proyom tepasi = 60mm)
    const top = 60;
    const w = +p.w, h = +p.h;
    let s = '';
    // devor
    s += `<rect x="${X(-W / 2)}" y="${Y(0)}" width="${W * k}" height="${(h + top) * k}" fill="url(#hatch)" stroke="#999"/>`;
    s += `<rect x="${X(-w / 2)}" y="${Y(top)}" width="${w * k}" height="${h * k}" fill="#fff" stroke="#777" stroke-dasharray="4 3"/>`;
    // Katalogdagi model bo'lsa — chizmada o'sha eshikning o'z rasmi (nalichnigi bilan), sxematik bezak o'rniga
    const known = (window.MADEIRA_MODELS || []).some(m => m[0] === p.model);
    const spec = window.DoorSpec ? window.DoorSpec.get(p.model) : null;
    if (spec) s += specDoor(p, r, spec, color, X, Y, top, h, k);
    else if (known && leaves === 1) {
      const base = location.hostname.indexOf('admin.') === 0 ? (C.siteUrl || 'https://madeira.uz') + '/' : '';
      const src = `${base}assets/doors-cut/${encodeURIComponent(p.model)}.webp?v=7`;
      const bw = +p.nal > 0 ? r.nalW : r.frameW, bh = +p.nal > 0 ? r.nalH : r.frameH;
      const by = top + C.rules.mountGap + r.frameH - bh;   // pastki chegarasi pol bilan bir xil
      s += `<image href="${src}" x="${X(-bw / 2)}" y="${Y(by)}" width="${bw * k}" height="${bh * k}" preserveAspectRatio="xMidYMax meet" filter="url(#tint-${p.model}-${color.slice(1)})"/>`;
      tintDef = tintFilter(p.model, color);
      if (p.glass && !(window.MADEIRA_GLASS && MADEIRA_GLASS.has(p.model))) {
        // ДО: har qanday modelga oyna qo'yiladi — polotnoda matlangan oyna + yupqa shtapik (raskladka) ramka.
        // Geometriya 3D bilan bir xil: x 20%–80% polotno eni, y 10%–48% polotno balandligi.
        const ly = top + C.rules.mountGap + C.rules.frameWidth + C.rules.leafGapTop, lw = r.leafW * k, lh = r.leafH * k;
        const gx = X(-r.leafW / 2) + lw * 0.2, gy = Y(ly) + lh * 0.1, gw = lw * 0.6, gh = lh * 0.38;
        const m = Math.max(2.5, lw * 0.035), mc = shade(color, -0.22), hi = shade(color, 0.25);
        s += `<g class="glass-insert">` +
          // shtapik: tashqi soya, rangli ramka, ichki yorug' qirra
          `<rect x="${gx - m}" y="${gy - m}" width="${gw + 2 * m}" height="${gh + 2 * m}" rx="1.5" fill="${mc}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>` +
          `<rect x="${gx - m / 2}" y="${gy - m / 2}" width="${gw + m}" height="${gh + m}" fill="none" stroke="${hi}" stroke-opacity=".55" stroke-width=".8"/>` +
          // matlangan oyna
          `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="url(#frost)"/>` +
          `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="url(#frostDots)" opacity=".5"/>` +
          // yaltirash chiziqlari
          `<path d="M${gx + gw * 0.12} ${gy + gh * 0.55} L${gx + gw * 0.42} ${gy + gh * 0.08}" stroke="#fff" stroke-opacity=".55" stroke-width="${Math.max(2, gw * 0.05)}" stroke-linecap="round"/>` +
          `<path d="M${gx + gw * 0.2} ${gy + gh * 0.68} L${gx + gw * 0.52} ${gy + gh * 0.18}" stroke="#fff" stroke-opacity=".35" stroke-width="${Math.max(1, gw * 0.02)}" stroke-linecap="round"/>` +
          `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width=".8"/>` +
          `</g>`;
      }
    } else {
    // nalichnik
    if (+p.nal > 0) s +=`<rect x="${X(-r.nalW / 2)}" y="${Y(top + h - r.frameH - (r.nalH - r.frameH))}" width="${r.nalW * k}" height="${r.nalH * k}" fill="${shade(color, -0.15)}" stroke="#333"/>`;
    // korobka
    const fy = top + C.rules.mountGap;
    s += `<rect x="${X(-r.frameW / 2)}" y="${Y(fy)}" width="${r.frameW * k}" height="${r.frameH * k}" fill="${shade(color, -0.25)}" stroke="#222"/>`;
    // polotno
    const ly = fy + C.rules.frameWidth + C.rules.leafGapTop;
    const handleRight = p.hingeSide === 'chap';
    for (let i = 0; i < leaves; i++) {
      const lx = leaves === 1 ? -r.leafW / 2 : (i === 0 ? -r.leafW - C.rules.leafGapSide / 2 : C.rules.leafGapSide / 2);
      const x = X(lx), y = Y(ly), lw = r.leafW * k, lh = r.leafH * k;
      s += `<rect x="${x}" y="${y}" width="${lw}" height="${lh}" fill="${color}" stroke="#111" stroke-width="1.2"/>`;
      s += leafDecor(x, y, lw, lh, p.col, color, p.glass);
      const hr = leaves === 1 ? handleRight : i === 0;
      const hx = hr ? x + lw - lw * 0.1 : x + lw * 0.1;
      const hy = y + lh * 0.5;
      s += `<rect x="${hx - 3}" y="${hy - 9}" width="6" height="18" rx="2" fill="#c9a24a" stroke="#6d5420"/>`;
      s += `<line x1="${hx}" y1="${hy}" x2="${hx + (hr ? -1 : 1) * 16}" y2="${hy}" stroke="#c9a24a" stroke-width="4" stroke-linecap="round"/>`;
      // naveslar
      const nx = hr ? x + 1 : x + lw - 4;
      [0.12, 0.85].forEach(t => { s += `<rect x="${nx}" y="${y + lh * t}" width="3" height="12" fill="#888"/>`; });
    }
    }
    const fy = top + C.rules.mountGap, ly = fy + C.rules.frameWidth + C.rules.leafGapTop, handleRight = p.hingeSide === 'chap';
    // o'lchamlar
    s += dim(X(-w / 2), Y(top + h), X(w / 2), Y(top + h), `proyom ${w}`, 28, false);
    s += dim(X(-w / 2), Y(top), X(-w / 2), Y(top + h), `proyom ${h}`, -(X(-w / 2) - X(-W / 2)) - 22, true);
    const lx0 = leaves === 1 ? -r.leafW / 2 : -r.leafW - C.rules.leafGapSide / 2;
    s += dim(X(lx0), Y(ly), X(lx0 + r.leafW), Y(ly), `polotno ${r.leafW}`, -14 - (top - 10) * k, false);
    s += dim(X(r.frameW / 2), Y(ly), X(r.frameW / 2), Y(ly + r.leafH), `${r.leafH}`, (X(W / 2) - X(r.frameW / 2)) + 18, true);

    // reja (yuqoridan ko'rinish): tepada xona, pastda koridor
    const inward = p.swing === 'ichkari', leafPx = r.leafW * k;
    const wallPx = Math.max(18, (+p.wall) * k * 1.4), py = Y(top + h) + 84 + (inward ? leafPx : 0);
    let plan = '';
    plan += `<text x="${X(-W / 2)}" y="${Y(top + h) + 72}" class="cap">Yuqoridan ko'rinish</text>`;
    plan += `<rect x="${X(-W / 2)}" y="${py}" width="${(W - w) / 2 * k}" height="${wallPx}" fill="url(#hatch)" stroke="#999"/>`;
    plan += `<rect x="${X(w / 2)}" y="${py}" width="${(W - w) / 2 * k}" height="${wallPx}" fill="url(#hatch)" stroke="#999"/>`;
    const fd = Math.min(wallPx, C.rules.frameDepth * k * 1.4);
    plan += `<rect x="${X(-r.frameW / 2)}" y="${py}" width="${C.rules.frameWidth * k}" height="${fd}" fill="${shade(color, -0.25)}"/>`;
    plan += `<rect x="${X(r.frameW / 2 - C.rules.frameWidth)}" y="${py}" width="${C.rules.frameWidth * k}" height="${fd}" fill="${shade(color, -0.25)}"/>`;
    if (r.dobor > 0 && p.dobor) {
      plan += `<rect x="${X(-r.frameW / 2)}" y="${py + fd}" width="${8 * k + 2}" height="${wallPx - fd}" fill="${shade(color, 0.15)}" stroke="#555"/>`;
      plan += `<rect x="${X(r.frameW / 2) - 8 * k - 2}" y="${py + fd}" width="${8 * k + 2}" height="${wallPx - fd}" fill="${shade(color, 0.15)}" stroke="#555"/>`;
      plan += `<text x="${X(-W / 2) - 4}" y="${py + wallPx / 2 + 4}" text-anchor="end" class="note">dobor ${r.dobor}</text>`;
    }
    const yHinge = inward ? py : py + wallPx;
    const dir = inward ? -1 : 1;
    const drawLeaf = (hx, len, sign) => {
      const ex = hx + sign * len * 0.0, ey = yHinge + dir * len;
      return `<line x1="${hx}" y1="${yHinge}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width="5"/>` +
        `<path d="M${hx} ${ey} A${len} ${len} 0 0 ${(sign > 0) === inward ? 1 : 0} ${hx + sign * len} ${yHinge}" fill="none" stroke="#999" stroke-dasharray="4 3"/>`;
    };
    if (leaves === 1) {
      const hingeX = handleRight ? X(-r.leafW / 2) : X(r.leafW / 2);
      plan += drawLeaf(hingeX, r.leafW * k, handleRight ? 1 : -1);
    } else {
      plan += drawLeaf(X(-r.leafW - 2), r.leafW * k, 1) + drawLeaf(X(r.leafW + 2), r.leafW * k, -1);
    }
    plan += `<text x="${X(W / 2) + 44}" y="${py - 4}" class="note">↑ xona</text><text x="${X(W / 2) + 44}" y="${py + wallPx + 12}" class="note">↓ koridor</text>`;
    plan += dim(X(W / 2), py, X(W / 2), py + wallPx, `devor ${p.wall}`, 30, true);

    const totalH = py + wallPx + (inward ? 0 : leafPx) + 30;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${Math.round(totalH)}" class="door-svg" role="img" aria-label="Eshik chizmasi">
<defs>
<marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 2L10 5L0 8z" fill="#555"/></marker>
<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#eee"/><line x1="0" y1="0" x2="0" y2="8" stroke="#ccc" stroke-width="3"/></pattern>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f1f6"/><stop offset=".5" stop-color="#b9d3df"/><stop offset="1" stop-color="#eef6f9"/></linearGradient>
<linearGradient id="frost" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#f4f8fa"/><stop offset=".45" stop-color="#dfe9ee"/><stop offset="1" stop-color="#c9d9e1"/></linearGradient>
${tintDef}<pattern id="frostDots" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="none"/><circle cx="1" cy="1" r=".55" fill="#fff"/><circle cx="3" cy="3" r=".45" fill="#9fb5c0" fill-opacity=".6"/></pattern>
</defs>
<style>.door-svg text{font:12px system-ui,sans-serif;fill:#333}.door-svg .note{font-size:11px;fill:#666}.door-svg .cap{font-weight:600}</style>
${s}${plan}</svg>`;
  }

  // 3D uchun: polotnoning old yuzasi (chizmadagi bilan bir xil naqsh), alohida SVG
  function leafSvg(p, r) {
    const color = (C.colors.find(c => c.id === p.color) || C.colors[0]).hex;
    const lw = r.leafW * 0.25, lh = r.leafH * 0.25;   // chizmadagi masshtabga yaqin, chiziq qalinligi mos bo'lsin
    const spec = window.DoorSpec ? window.DoorSpec.get(p.model) : null;
    if (spec) return window.DoorSpec.svgDoc(spec, { w: lw, h: lh, color, glass: !!p.glass });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lw} ${lh}" width="${lw}" height="${lh}">
<defs><linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f1f6"/><stop offset=".5" stop-color="#b9d3df"/><stop offset="1" stop-color="#eef6f9"/></linearGradient></defs>
<rect width="${lw}" height="${lh}" fill="${color}"/>${leafDecor(0, 0, lw, lh, p.col, color, p.glass)}</svg>`;
  }

  window.MadeiraDoor = { calc, svg, leafSvg, shade };
})();
