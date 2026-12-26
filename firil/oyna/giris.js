// Valles Studio açılışı: öteki oyunlardakiyle aynı animasyon (ordek_ailesi/lib/valles_acilis.dart), video olarak.
// Video: gorsel/valles_dik.mp4 ve valles_yatay.mp4 (gorsel/kaynak/valles.md nasıl üretildiğini anlatır).
// Oyun bu sırada arkada yüklenir ve durur; bitince ekran V biçiminde açılır. Dokununca geçilir.
// Adrese ?giris=0 eklenirse açılış gösterilmez (denemeler için).
const Giris = (() => {
  const CIKIS = 3.9, SURE = 0.6; // saniye: videoda logo tamamlanır, sonra V açılır
  const el = document.getElementById('giris'), v = el.querySelector('video');
  let bildir; const api = { acik: true, bitti: new Promise(r => { bildir = r; }) };
  if (/[?&]giris=0/.test(location.search)) { el.remove(); document.documentElement.className = ''; api.acik = false; bildir(); return api; }

  const dik = innerHeight > innerWidth * 1.25, [VW, VH] = dik ? [720, 1560] : [1280, 720];
  const sade = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ses = true; try { ses = JSON.parse(localStorage.getItem('firil') || '{}').snd !== false; } catch (e) {}
  let hazir = false, atla = false, hata = false, cikis = -1, gecen = 0, duran = 0, eski = -1, once = 0, kenar = null;
  addEventListener('load', () => { hazir = true; });

  const yer = () => { const k = Math.max(innerWidth / VW, innerHeight / VH), w = VW * k, h = VH * k; return { w, h, x: (innerWidth - w) / 2, y: (innerHeight - h) / 2 }; };
  const yerles = () => { const q = yer(); v.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`; };
  yerles(); addEventListener('resize', yerles);
  v.onerror = () => { hata = true; };
  v.addEventListener('timeupdate', () => { if (v.currentTime > 0) el.classList.add('oynuyor'); }); // ilk kareden önce Android'in gri oynat resmi görünmesin
  const ad = 'gorsel/valles_' + (dik ? 'dik' : 'yatay');
  if (sade) { v.remove(); el.style.background = `#140c24 url(${ad}.webp) center/cover`; } // hareket azaltılmışsa yalnızca duran logo
  else { v.src = ad + '.mp4'; v.volume = 0.6; v.muted = !ses; v.play().catch(() => { v.muted = true; v.play().catch(() => { hata = true; }); }); } // tarayıcı ilk dokunuştan önce sese izin vermeyebilir

  const gec = e => { if (!api.acik) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'pointerdown' || !e.repeat) atla = true; };
  el.addEventListener('pointerdown', gec); addEventListener('keydown', gec, true);

  // Kanyonun V'si büyüyüp ekranı yutar, içinden oyun görünür. Ölçüler valles_acilis.dart `_Olcu` ve `_cikisV` ile aynı
  function ac(u) {
    if (sade || !CSS.supports('clip-path', 'path(evenodd,"M0 0H1V1Z")')) { el.style.opacity = 1 - u; return; }
    const q = yer(), { w, h } = q, dikey = h > w * 1.25, s = Math.min(w * 1.06, h * 0.8), zemin = h * (dikey ? 0.585 : 0.6), agiz = zemin + (h - zemin) * 0.1, dip = h * 0.985, derin = dip - agiz;
    const yari0 = Math.min(derin * (h > w * 1.25 ? 0.33 : 0.42), s * 0.3), kar = (a, b, k) => a + (b - a) * k, c = u ** 3, g = Math.min(1, u / 0.62), uza = g < 0.5 ? 4 * g ** 3 : 1 - (2 - 2 * g) ** 3 / 2;
    const ust = kar(agiz + derin * 0.05, -h * 0.3, uza), uc = kar(dip, h * 3.4, c ** 1.6), egim = kar(yari0 * 0.36 / derin, w * 0.98 / (h * 3.7), c) + 0.3 * Math.sin(u * Math.PI) * w / h, yari = egim * (uc - ust) * Math.min(1, u * 6);
    const x = q.x + w / 2, f = n => n.toFixed(1), V = `M${f(x - yari)} ${f(q.y + ust)}L${f(x + yari)} ${f(q.y + ust)}L${f(x)} ${f(q.y + uc)}Z`;
    el.style.clipPath = `path(evenodd,"M0 0H${innerWidth}V${innerHeight}H0Z${V}")`;
    v.style.transformOrigin = `50% ${agiz}px`; v.style.transform = `scale(${1 + 0.22 * c})`;
    if (!kenar) { document.body.insertAdjacentHTML('beforeend', '<svg id="girisV" aria-hidden="true"><path stroke="#ffd183"/><path stroke="#ffdc9b"/><path stroke="#fff4e2"/></svg>'); kenar = document.getElementById('girisV'); }
    [[0.05, 0.2], [0.022, 0.45], [0.007, 1]].forEach(([k, o], i) => { const p = kenar.children[i]; p.setAttribute('d', V); p.setAttribute('stroke-width', s * k * (0.6 + c)); p.setAttribute('opacity', o * Math.min(1, (1 - u) / 0.25)); });
  }
  function kapat() {
    el.style.display = 'none'; if (kenar) kenar.remove(); removeEventListener('resize', yerles); removeEventListener('keydown', gec, true);
    const sil = () => el.remove(); if (v.paused || v.muted) sil(); else { v.onended = sil; setTimeout(sil, 2500); } // sesin son tınısı bitsin
  }
  function adim(now) {
    const dt = Math.min(0.05, (now - once) / 1000 || 0); once = now;
    if (cikis < 0) {
      gecen += dt; if (v.currentTime === eski) duran += dt; else { duran = 0; eski = v.currentTime; }
      const tamam = atla || hata || (sade ? gecen > 1.4 : eski >= CIKIS || (eski > 0 ? duran > 2.5 : gecen > 6)); // video takılır ya da hiç başlamazsa oyun beklemesin
      if (tamam && (hazir || gecen > 9)) { cikis = 0; if (atla || eski < CIKIS) v.pause(); /* yarıda kalan girişin sesi oyuna taşmasın */ api.acik = false; document.documentElement.className = ''; el.style.pointerEvents = 'none'; bildir(); }
    } else { cikis += dt / SURE; if (cikis >= 1) return kapat(); ac(cikis); }
    requestAnimationFrame(adim);
  }
  requestAnimationFrame(adim);
  return api;
})();
