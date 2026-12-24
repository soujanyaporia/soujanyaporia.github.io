/**
 * A robot pupil: plays lessons in the dev preview with real taps and drags, and reports every screen it cannot finish.
 * In the page: await import('/singapore-primary-maths/scripts/robot-pupil.js'); await robot(['p1s-wn-02', …]);
 * It checks that each part can really be touched where a child would touch it.
 */
window.robot = async (ids, base = '/singapore-primary-maths/') => {
  document.documentElement.dataset.motion = 'reduced';
  const sleep = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], bad = [];
  const until = async (f, ms = 2500) => { for (const t0 = performance.now(); performance.now() - t0 < ms;) { const v = f(); if (v) return v; await sleep(15); } return null; };
  const at = (x, y) => { const p = new DOMPoint(x, y).matrixTransform($('svg.stage').getScreenCTM()); return [p.x, p.y]; };
  const ev = (el, type, [x, y]) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1 }));
  const mean = a => a.reduce((n, v) => n + v, 0) / a.length;
  const mid = s => {
    if (s.k === 'brace' || s.k === 'line' || s.k === 'hop') return [(s.x + s.x2) / 2, (s.y + (s.y2 ?? s.y)) / 2];
    if (s.k === 'pie') { const a = (s.from + s.to) / 2 * Math.PI / 180; return [s.x + Math.sin(a) * s.r * .6, s.y - Math.cos(a) * s.r * .6]; }
    if (s.k === 'arc') { const a = (s.from + s.to) / 2 * Math.PI / 180; return [s.x + Math.cos(a) * s.r * .75, s.y - Math.sin(a) * s.r * .75]; }
    if (s.k === 'poly') return [s.x + mean(s.pts.map(p => p[0])), s.y + mean(s.pts.map(p => p[1]))];
    if (s.k === 'text') return [s.x + (s.at === 'start' ? 4 : s.at === 'end' ? -4 : 0), s.y - (s.size ?? 8) * .35];
    return [s.x, s.y];
  };
  const grab = SVGElement.prototype.setPointerCapture;
  SVGElement.prototype.setPointerCapture = () => {};
  let n = 0;
  for (const id of ids) {
    let m;
    try { m = (await import(`${base}src/lesson/lessons/${id}.ts`)).default; } catch (e) { bad.push(`${id}: ${e.message}`); continue; }
    const fresh = JSON.stringify({ v: 1, attempt: '0123456789abcdef', seed: 5, at: 0, climb: null });
    location.hash = '#/skills'; await sleep(40);
    for (const k of Object.keys(localStorage)) if (k.includes('flow.v1') && k.endsWith(`:${id}`)) localStorage.setItem(k, fresh);
    location.hash = `#/teach/${id}`;
    for (let i = 0; i < m.beats.length; i++) {
      const b = m.beats[i], no = t => bad.push(`${id} screen ${i + 1} (${b.k}): ${t}`);
      if (!await until(() => $('.fl-say')?.textContent === b.say && $('.fl-foot') && !$('.fl-foot').className.includes('good'), 12000)) { no(`did not open; showing “${$('.fl-say')?.textContent ?? 'nothing'}”`); break; }
      await sleep(30); n++;
      const press = () => $('.fl-foot .fl-go')?.click(), good = () => $('.fl-foot')?.className.includes('good');
      try {
        if (b.k === 'choose') $$('.fl-options button').find(x => x.textContent === b.options.find(o => o.ok).t).click();
        else if (b.k === 'type') {
          for (const c of b.answer.replace(/[, ]/g, '')) { const k = $$('.fl-pad button').find(x => x.textContent === c); if (!k) no(`there is no ${c} key`); k?.click(); await sleep(12); }
          await sleep(15); press();
        } else if (b.k === 'many') { for (const j of b.ok) $$('.fl-cards button')[j].click(); await sleep(15); press(); }
        else if (b.k === 'slide') {
          const r = $('.fl-range'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(r, String(b.goal)); r.dispatchEvent(new Event('input', { bubbles: true })); await sleep(30); press();
        } else if (b.k === 'tap') {
          for (const t of b.ok) {
            const before = $$('.is-hot').length, el = document.elementFromPoint(...at(...mid(b.pic.find(q => q.id === t)))), g = el?.closest('g.is-tap');
            if (!g) no(`${t} cannot be tapped in its middle`); else { g.dispatchEvent(new MouseEvent('click', { bubbles: true })); await sleep(20); if (b.ok.length > 1 && $$('.is-hot').length !== before + 1) no(`tapping ${t} changed something else`); }
          }
          await sleep(15); press();
        } else if (b.k === 'drag') {
          const used = new Set(), plan = [], count = {};
          for (const [z, w] of Object.entries(b.into)) if (Array.isArray(w)) for (const q of w) { plan.push([q, z]); used.add(q); }
          for (const [z, w] of Object.entries(b.into)) if (typeof w === 'number') for (const q of b.move.filter(q => !used.has(q)).slice(0, w)) { plan.push([q, z]); used.add(q); }
          for (const [q, z] of plan) {
            const from = at(...mid(b.pic.find(x => x.id === q))), t = mid(b.pic.find(x => x.id === z)), g = document.elementFromPoint(...from)?.closest('g.is-drag');
            if (!g) { no(`${q} cannot be picked up in its middle`); continue; }
            const c = count[z] = (count[z] ?? -1) + 1, to = at(t[0] + (c % 3 - 1) * 2, t[1] + (Math.floor(c / 3) % 3 - 1) * 2);
            ev(g, 'pointerdown', from); await sleep(12); ev($('svg.stage'), 'pointermove', to); await sleep(12); ev($('svg.stage'), 'pointerup', to); await sleep(12);
          }
          await sleep(15); press();
        } else if (b.k === 'end') $$('.hill-end.can-pick')[b.ball >= (b.hill.lo + b.hill.hi) / 2 ? 1 : 0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        else if (b.k === 'place') {
          // Slide along the hill, reading the ball's number, and let go at the right one.
          const h = $('svg.hill'), box = h.getBoundingClientRect(), y = box.top + box.height * .4, now = () => Number(/ball is at ([\d,]+)/.exec(h.getAttribute('aria-label'))[1].replace(/,/g, ''));
          let l = box.left, r = box.right, x = (l + r) / 2; ev(h, 'pointerdown', [x, y]); await sleep(30);
          for (let q = 0; q < 24 && now() !== b.at; q++) { if (now() < b.at) l = x; else r = x; x = (l + r) / 2; ev(h, 'pointermove', [x, y]); await sleep(30); }
          ev(h, 'pointerup', [x, y]);
        }
        else { if (b.k !== 'watch') { bad.push(`(${id} screen ${i + 1} is a ${b.k} screen: play it by hand)`); break; } }
      } catch (e) { no(e.message); break; }
      if (!await until(good, b.k === 'watch' ? 9000 : 'hill' in b && b.hill ? 9000 : 6000)) { no('the right answer was not accepted: ' + ($('.fl-foot p')?.textContent ?? 'no reply')); break; }
      press(); await sleep(15);
    }
  }
  SVGElement.prototype.setPointerCapture = grab;
  return `${ids.length} lessons, ${n} screens played.\n${bad.join('\n') || 'No problems.'}`;
};
