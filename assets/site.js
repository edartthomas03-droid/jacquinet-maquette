{
const $ = (s, c = document) => [...c.querySelectorAll(s)];

// Menu mobile
const b = $('.burger')[0], m = document.getElementById('menu');
const menu = on => { m.classList.toggle('on', on); b.setAttribute('aria-expanded', on); };
b.addEventListener('click', () => menu(!m.classList.contains('on')));
addEventListener('keydown', ev => ev.key === 'Escape' && menu(false));

// « Nos travaux » : s'ouvre au survol, au clic et au clavier
const dd = $('.dd')[0], db = $('.dd-b')[0];
let au = 0, fin;
const sous = on => { clearTimeout(fin); if (on && !dd.classList.contains('on')) au = Date.now(); dd.classList.toggle('on', on); db.setAttribute('aria-expanded', on); };
db.addEventListener('click', () => sous(!dd.classList.contains('on') || Date.now() - au < 400));
dd.addEventListener('pointerenter', ev => ev.pointerType === 'mouse' && sous(true));
dd.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') fin = setTimeout(() => sous(false), 180); });
dd.addEventListener('focusout', ev => { if (ev.relatedTarget && !dd.contains(ev.relatedTarget)) sous(false); });
dd.addEventListener('keydown', ev => { if (ev.key === 'Escape' && dd.classList.contains('on')) { sous(false); db.focus(); } });
document.addEventListener('pointerdown', ev => { if (!dd.contains(ev.target)) sous(false); });

// Curseurs avant / après
for (const r of $('.ba input')) r.addEventListener('input', () => r.parentNode.style.setProperty('--x', r.value + '%'));

// Avant / après : un seul à la fois (sans JavaScript, ils s'affichent tous)
for (const z of $('.avap')) {
  const bs = $('.avap-l button', z), vs = $('.ba', z);
  const show = n => { vs.forEach((v, i) => v.hidden = i !== n); bs.forEach((x, i) => x.setAttribute('aria-pressed', i === n)); };
  bs.forEach((x, i) => x.addEventListener('click', () => show(i)));
  $('.avap-l', z)[0].hidden = false; show(0);
}

// Réalisations : filtres, et 12 photos à la fois (sans JavaScript, tout est affiché)
const g = $('.grille[data-max]')[0];
if (g) {
  const f = $('.filtres button'), v = $('.voir')[0];
  let k = '', n = +g.dataset.max;
  const draw = () => {
    const ok = $('.tile', g).filter(t => !k || t.dataset.cat === k);
    for (const t of $('.tile', g)) t.hidden = !ok.slice(0, n).includes(t);
    v.hidden = ok.length <= n; v.textContent = `Voir les ${ok.length - n} autres chantiers`;
  };
  for (const x of f) x.addEventListener('click', () => {
    for (const y of f) y.setAttribute('aria-pressed', y === x);
    k = x.dataset.f; n = +g.dataset.max; draw();
  });
  v.addEventListener('click', () => { const t = $('.tile:not([hidden])', g).length; n = 999; draw(); $('.tile:not([hidden]) .zoom', g)[t].focus({ preventScroll: true }); });
  draw();
}

// Devis : le projet choisi sur la page précédente est déjà coché
for (const c of $('#devis [data-k]')) if ('#' + c.dataset.k === location.hash) c.checked = true;

// Agrandissement des photos
if ($('.zoom').length) {
  const d = document.createElement('dialog');
  d.innerHTML = '<img alt=""><p></p><button type="button" aria-label="Fermer">×</button>';
  document.body.append(d);
  const [i, p, c] = d.children;
  c.addEventListener('click', () => d.close());
  d.addEventListener('click', ev => ev.target === d && d.close());
  for (const z of $('.zoom')) z.addEventListener('click', () => {
    const cap = z.parentNode.querySelector('figcaption').children;
    i.src = z.dataset.full; i.alt = z.querySelector('img').alt;
    p.textContent = cap[0].textContent + '. ' + cap[1].textContent + '. ' + cap[2].textContent;
    d.showModal();
  });
}

// Formulaire de devis : si l'envoi échoue, on le dit et on propose le SMS
for (const q of $('#devis')) q.addEventListener('submit', async ev => {
  ev.preventDefault();
  const out = q.querySelector('.retour'), btn = q.querySelector('[type=submit]'), d = new FormData(q);
  const say = (txt, sms) => {
    out.textContent = '';
    const p = document.createElement('p'); p.textContent = txt; out.append(p);
    if (sms) { const a = document.createElement('a'); a.className = 'btn noir'; a.href = sms; a.textContent = 'Envoyer par SMS'; out.append(a); }
    out.scrollIntoView({ block: 'nearest' });
  };
  if ([...q.photos.files].length > 4) return say('Choisissez 4 photos au maximum.');
  if ([...q.photos.files].some(x => x.size > 8e6)) return say('Une des photos dépasse 8 Mo. Choisissez une version plus légère.');
  btn.disabled = true; say('Envoi en cours…');
  try {
    const r = await fetch(q.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.erreur);
    q.reset(); say('Votre demande est bien partie. Nous vous rappelons au plus vite.');
  } catch {
    const t = `Demande de devis\nProjet : ${d.getAll('projet[]').join(', ') || 'à préciser'}\nCommune : ${d.get('commune')}\nDélai : ${d.get('delai')}\n${d.get('message')}\n${d.get('nom')}, ${d.get('telephone')}`;
    say('Votre demande n’a pas pu être envoyée. Appelez le 06 78 51 75 81, ou envoyez-la par SMS : le message est déjà rédigé.', 'sms:+33678517581?&body=' + encodeURIComponent(t));
  }
  btn.disabled = false;
});
}
