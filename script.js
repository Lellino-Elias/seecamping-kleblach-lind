/* Seecamping Kleblach-Lind · Startseite */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Kopfleiste: über dem Foto durchsichtig, danach hell und fest ---------- */
  const kopf = $('#kopf');
  const heroBild = $('.hero-bildfeld');
  const kopfStand = () => {
    kopf.classList.toggle('fest', scrollY > 40);   // früh umschalten, damit nichts hinter Logo und Navigation durchläuft
  };
  addEventListener('scroll', kopfStand, { passive: true });
  addEventListener('resize', kopfStand);
  kopfStand();

  /* ---------- Menü am Handy ---------- */
  const menue = $('#menue');
  const menueKnopf = $('.menue-knopf');
  const menueAuf = (auf) => {
    menue.hidden = !auf;
    menueKnopf.setAttribute('aria-expanded', String(auf));
    document.documentElement.style.overflow = auf ? 'hidden' : '';
    (auf ? $('.menue-zu') : menueKnopf).focus({ preventScroll: true });
  };
  menueKnopf.addEventListener('click', () => menueAuf(true));
  $('.menue-zu').addEventListener('click', () => menueAuf(false));
  $$('a', menue).forEach((a) => a.addEventListener('click', () => { menue.hidden = true; menueKnopf.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menue.hidden) menueAuf(false); });

  /* ---------- Navigation: aktueller Abschnitt ---------- */
  const navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) navLinks.forEach((a) => a.toggleAttribute('aria-current', false)); });
      es.forEach((e) => { if (e.isIntersecting) { const a = navLinks.find((n) => n.getAttribute('href') === '#' + e.target.id); if (a) a.setAttribute('aria-current', 'true'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => { const z = $(a.getAttribute('href')); if (z) io.observe(z); });
    io.observe($('#start')); io.observe($('#umgebung'));
  }

  /* ---------- Einblenden beim Scrollen ---------- */
  /* Nur Bilder decken sich auf, Text steht einfach da. Dazu zählt das Zahlenband einmal hoch. */
  const zeig = $$('[data-bild]');
  const zahlen = $$('[data-zaehl]');
  const zaehlHoch = (el) => {
    const ziel = +el.dataset.zaehl; const t0 = performance.now();
    const schritt = (t) => { const k = Math.min(1, (t - t0) / 600); el.textContent = Math.round(ziel * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(schritt); };
    requestAnimationFrame(schritt);
  };
  if ('IntersectionObserver' in window && !ruhig.matches) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    zeig.forEach((el) => io.observe(el));
    const zo = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { zaehlHoch(e.target); zo.unobserve(e.target); } });
    }, { threshold: 0.6 });
    zahlen.forEach((el) => zo.observe(el));
  } else {
    zeig.forEach((el) => el.classList.add('da'));
  }

  /* ---------- Bilder im Hintergrund vorladen ----------
     Der erste Bildschirm hat Vorrang. Sobald die Seite geladen ist und der Browser Luft hat,
     werden die übrigen Bilder in der Reihenfolge der Seite geholt, immer drei auf einmal.
     So sind die nächsten Abschnitte schon da, bevor man hinscrollt.
     Wer im Browser Daten spart oder eine sehr langsame Verbindung hat, lädt weiter erst beim Scrollen. */
  const vorladen = () => {
    const netz = navigator.connection || {};
    if (netz.saveData || /(^|-)2g$/.test(netz.effectiveType || '')) return;
    const rest = $$('img[loading="lazy"]');
    const naechste = () => {
      const gruppe = rest.splice(0, 3);
      if (!gruppe.length) return;
      let offen = gruppe.length;
      const fertig = () => { if (--offen === 0) naechste(); };
      gruppe.forEach((img) => {
        img.loading = 'eager';
        if (img.complete) { fertig(); return; }
        img.addEventListener('load', fertig, { once: true });
        img.addEventListener('error', fertig, { once: true });
      });
    };
    naechste();
  };
  const wennRuhig = () => ('requestIdleCallback' in window ? requestIdleCallback(vorladen, { timeout: 1200 }) : setTimeout(vorladen, 300));
  if (document.readyState === 'complete') wennRuhig(); else addEventListener('load', wennRuhig, { once: true });

  /* ---------- Saison-Countdown ---------- */
  const START = new Date(2027, 3, 15);   // 15. April 2027
  const ENDE = new Date(2027, 9, 17);    // 17. Oktober 2027
  const countdown = (jetzt = new Date()) => {
    const heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
    const tage = Math.round((START - heute) / 864e5);
    let kurz, zeile, lang;
    if (tage > 1) {
      kurz = `Noch ${tage} Tage bis zur Saisoneröffnung`; zeile = 'Saison 2027: 15. April bis 17. Oktober';
      lang = `Noch ${tage} Tage bis zur Saisoneröffnung am 15. April.`;
    } else if (tage === 1) {
      kurz = 'Morgen eröffnen wir die Saison'; zeile = 'Saison 2027: 15. April bis 17. Oktober';
      lang = 'Morgen eröffnen wir die Saison.';
    } else if (heute <= ENDE) {
      kurz = 'Wir haben geöffnet'; zeile = 'Saison 2027: bis 17. Oktober';
      lang = 'Wir haben geöffnet und freuen uns auf Sie.';
    } else {
      kurz = 'Die Saison 2027 ist zu Ende'; zeile = 'Wir sehen uns im Frühjahr wieder';
      lang = 'Die Saison 2027 ist zu Ende. Wir sehen uns im Frühjahr wieder.';
    }
    return { kurz, zeile, lang, tage };
  };
  window.seecampingCountdown = countdown;
  const cd = countdown();
  $$('[data-countdown]').forEach((el) => { el.textContent = cd[el.dataset.countdown]; });

  /* ---------- Preisrechner (Preise 2027 laut Preisliste) ---------- */
  const PREISE = {
    stell: { name: 'Stellplatz', hs: { basis: 26, erw: 14, kind: 9 }, ns: { basis: 21, erw: 12, kind: 8 }, hund: 5, strom: 4, taxe: 4 },
    zelt: { name: 'Zeltplatz', hs: { basis: 16, erw: 11, kind: 7 }, ns: { basis: 14, erw: 9, kind: 5 }, hund: 5, strom: 4, taxe: 4, groesse: [0, 1, 2] },
    cube: { name: 'Wood Cube', hs: { basis: 155 }, ns: { basis: 145 }, hund: 10, taxe: 4.5, max: 4, reinigung: 50 },
  };
  const euro = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + ' €';

  const rechne = (z) => {
    const p = PREISE[z.art]; const s = p[z.saison]; const zeilen = [];
    if (z.art === 'cube') {
      zeilen.push(['Wood Cube für bis zu 4 Personen', s.basis]);
    } else {
      zeilen.push([`${p.name} inklusive 1 Person`, s.basis]);
      if (z.art === 'zelt' && z.zelt > 0) zeilen.push([z.zelt === 1 ? 'Zelt ab 3 × 3 m' : 'Zelt ab 5 × 3 m', p.groesse[z.zelt]]);
      if (z.erw > 1) zeilen.push([`${z.erw - 1} weitere ${z.erw - 1 === 1 ? 'Person' : 'Personen'} ab 16`, (z.erw - 1) * s.erw]);
      if (z.kind > 0) zeilen.push([`${z.kind} ${z.kind === 1 ? 'Kind' : 'Kinder'} von 4 bis 15`, z.kind * s.kind]);
      if (z.baby > 0) zeilen.push([`${z.baby} ${z.baby === 1 ? 'Kind' : 'Kinder'} von 0 bis 3`, 0]);
      if (z.strom) zeilen.push(['Strompauschale', p.strom]);
    }
    if (z.hund > 0) zeilen.push([`${z.hund} ${z.hund === 1 ? 'Hund' : 'Hunde'}`, z.hund * p.hund]);
    const zwischen = zeilen.reduce((a, b) => a + b[1], 0);
    const taxe = z.erw * p.taxe;
    zeilen.push([`Ortstaxe, ${z.erw} × ${euro(p.taxe)}`, taxe]);
    return { zeilen, zwischen, taxe, summe: zwischen + taxe };
  };
  window.seecampingRechne = rechne;

  const form = $('#rechner');
  if (form) {
    const z = { art: 'stell', saison: 'ns', erw: 2, kind: 0, baby: 0, hund: 0, strom: true, zelt: 0 };
    const BEISPIELE = {
      paar: { art: 'stell', saison: 'ns', erw: 2, kind: 0, baby: 0, hund: 0, strom: true, zelt: 0 },
      familie: { art: 'stell', saison: 'hs', erw: 2, kind: 2, baby: 0, hund: 0, strom: true, zelt: 0 },
      cube: { art: 'cube', saison: 'ns', erw: 2, kind: 0, baby: 0, hund: 0, strom: true, zelt: 0 },
    };
    const summeEl = $('#summe'); const belegEl = $('#beleg-zeilen'); const hinweisEl = $('#beleg-hinweis');
    let gezeigt = 45; let lauf = 0;

    const zaehle = (ziel) => {
      cancelAnimationFrame(lauf);
      if (ruhig.matches || gezeigt === ziel) { gezeigt = ziel; summeEl.textContent = euro(ziel); return; }
      const von = gezeigt; const t0 = performance.now(); const halb = !Number.isInteger(ziel);
      const schritt = (t) => {
        const k = Math.min(1, (t - t0) / 380); const e = 1 - Math.pow(1 - k, 3);
        const w = von + (ziel - von) * e;
        gezeigt = k === 1 ? ziel : (halb ? Math.round(w * 2) / 2 : Math.round(w));
        summeEl.textContent = euro(gezeigt);
        if (k < 1) lauf = requestAnimationFrame(schritt);
      };
      lauf = requestAnimationFrame(schritt);
    };

    const zeichne = () => {
      const p = PREISE[z.art];
      if (p.max) {             // Wood Cube: höchstens 4 Personen
        while (z.erw + z.kind + z.baby > p.max) { if (z.baby) z.baby--; else if (z.kind) z.kind--; else z.erw--; }
      }
      const voll = p.max && z.erw + z.kind + z.baby >= p.max;
      $$('[data-zaehler]', form).forEach((el) => {
        const k = el.dataset.zaehler; const [minus, plus] = $$('button', el);
        $('output', el).textContent = z[k];
        minus.disabled = z[k] <= +el.dataset.min;
        plus.disabled = z[k] >= +el.dataset.max || (voll && k !== 'hund');
      });
      $$('[data-nur]', form).forEach((el) => { el.hidden = !el.dataset.nur.split(' ').includes(z.art); });
      form.elements.art.value = z.art; form.elements.saison.value = z.saison;
      form.elements.strom.checked = z.strom; form.elements.zelt.value = String(z.zelt);

      const r = rechne(z);
      belegEl.innerHTML = r.zeilen.map(([t, w]) => `<div><dt>${t}</dt><dd>${w === 0 ? 'kostenlos' : euro(w)}</dd></div>`).join('');
      zaehle(r.summe);
      const saison = z.saison === 'hs' ? 'Hauptsaison' : 'Nebensaison';
      let h = `Richtpreis für die ${saison}, inklusive Ortstaxe für Personen ab 16.`;
      if (z.kind > 0) h += ' Ob für Kinder Ortstaxe dazukommt, sagen wir Ihnen gern.';
      if (z.art === 'cube') h += ` Dazu kommt einmalig die Endreinigung mit ${euro(p.reinigung)}.`;
      hinweisEl.textContent = h;
      $$('[data-beispiel]', form).forEach((b) => {
        const v = BEISPIELE[b.dataset.beispiel];
        b.setAttribute('aria-pressed', String(Object.keys(v).every((k) => v[k] === z[k] || (k === 'strom' && z.art === 'cube') || (k === 'zelt' && z.art !== 'zelt'))));
      });
    };

    form.addEventListener('click', (e) => {
      const s = e.target.closest('[data-schritt]');
      if (s) { const el = s.closest('[data-zaehler]'); const k = el.dataset.zaehler; z[k] = Math.max(+el.dataset.min, Math.min(+el.dataset.max, z[k] + +s.dataset.schritt)); zeichne(); return; }
      const b = e.target.closest('[data-beispiel]');
      if (b) { Object.assign(z, BEISPIELE[b.dataset.beispiel]); zeichne(); }
    });
    form.addEventListener('change', (e) => {
      const n = e.target.name;
      if (n === 'art' || n === 'saison') z[n] = e.target.value;
      if (n === 'strom') z.strom = e.target.checked;
      if (n === 'zelt') z.zelt = +e.target.value;
      zeichne();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    zeichne();
  }

  /* ---------- Ein Tag am See: am Laptop bleibt der Abschnitt stehen, die Sonne wandert ---------- */
  const tag = $('#tag');
  if (tag) {
    const gross = matchMedia('(min-width: 1000px) and (min-height: 620px)');
    const momente = $$('.tag-liste li', tag);
    const sonne = $('.tag-sonne', tag); const himmel = $('.tag-bahn', tag); const marken = $$('.tag-marken li', tag);
    const FARBEN = [[207, 230, 226], [252, 247, 237], [245, 221, 176]];   // Morgen, Morgenlicht, Abendgold
    const mische = (p) => {
      const x = p * 2; const i = Math.min(1, Math.floor(x)); const k = x - i;
      return 'rgb(' + FARBEN[i].map((c, j) => Math.round(c + (FARBEN[i + 1][j] - c) * k)).join(',') + ')';
    };
    let aktiv = -1; let wartet = false; let fix = false;

    const stand = () => {
      wartet = false;
      if (!fix) return;
      const r = tag.getBoundingClientRect(); const weg = tag.offsetHeight - innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / weg));
      const i = Math.min(momente.length - 1, Math.floor(p * momente.length));
      if (i !== aktiv) { aktiv = i; momente.forEach((m, j) => { m.classList.toggle('an', j === i); $('button', m).setAttribute('aria-expanded', String(j === i)); }); marken.forEach((m, j) => m.classList.toggle('an', j === i)); }
      const t = 0.02 + p * 0.96;
      const b = himmel.clientWidth; const h = himmel.clientHeight;
      const x = t * b; const y = (190 - 720 * t * (1 - t)) / 200 * h;
      sonne.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(p * 90).toFixed(1)}deg)`;
      tag.style.setProperty('--tagfarbe', mische(p));
    };
    const rufe = () => { if (!wartet) { wartet = true; requestAnimationFrame(stand); } };
    const richte = () => {
      const soll = gross.matches && !ruhig.matches;
      if (soll !== fix) {
        fix = soll; tag.classList.toggle('fix', fix); aktiv = -1;
        if (!fix) { momente.forEach((m) => { m.classList.remove('an'); $('button', m).removeAttribute('aria-expanded'); }); tag.style.removeProperty('--tagfarbe'); }
      }
      rufe();
    };
    momente.forEach((m, i) => $('button', m).addEventListener('click', () => {
      if (!fix) return;
      const weg = tag.offsetHeight - innerHeight;
      scrollTo({ top: tag.getBoundingClientRect().top + scrollY + ((i + 0.5) / momente.length) * weg, behavior: 'smooth' });
    }));
    addEventListener('scroll', rufe, { passive: true });
    addEventListener('resize', richte);
    gross.addEventListener('change', richte); ruhig.addEventListener('change', richte);
    richte();
  }

  /* ---------- Anfrage: fertige E-Mail im eigenen Mailprogramm ---------- */
  const anfrage = $('#anfrage');
  if (anfrage) {
    const datum = (v) => { if (!v) return 'noch offen'; const [j, m, t] = v.split('-'); return `${t}.${m}.${j}`; };
    anfrage.elements.anreise.addEventListener('change', (e) => { if (e.target.value) anfrage.elements.abreise.min = e.target.value; });
    anfrage.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = anfrage.elements;
      const zeilen = [
        'Guten Tag,', '', 'ich möchte unverbindlich anfragen:', '',
        `Anreise: ${datum(f.anreise.value)}`,
        `Abreise: ${datum(f.abreise.value)}`,
        `Unterkunft: ${f.unterkunft.value}`,
        `Erwachsene: ${f.erwachsene.value || 0}`,
        `Kinder: ${f.kinder.value || 0}`,
        `Hunde: ${f.hunde.value || 0}`,
      ];
      if (f.nachricht.value.trim()) zeilen.push('', f.nachricht.value.trim());
      zeilen.push('', 'Freundliche Grüße', f.name.value.trim());
      const betreff = `Anfrage ${f.unterkunft.value}${f.anreise.value ? ' ab ' + datum(f.anreise.value) : ''}`;
      location.href = `mailto:info@seecamping.co.at?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(zeilen.join('\n'))}`;
    });
  }
})();
