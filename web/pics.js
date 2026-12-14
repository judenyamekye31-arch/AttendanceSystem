(async function () {
  const STANDARD = ['logo.png', 'bg1.webp', 'bg2.webp', 'bg3.webp'];
  let files = [], dir = '';

  // Ask the server for the picture list; if that fails, use the standard names
  try {
    const r = await fetch('/api/images');
    if (r.ok) {
      const d = await r.json();
      files = d.files || [];
      dir = d.dir || '';
    }
  } catch (e) { }
  if (!files.length) files = STANDARD;

  const isLogo = n => /logo|umat/i.test(n);
  const url = n => '/images/' + encodeURIComponent(n);
  const works = u => new Promise(res => {
    const i = new Image();
    i.onload = () => res(true);
    i.onerror = () => res(false);
    i.src = u;
  });

  // keep only pictures that really load
  const logoFile = files.find(isLogo);
  const logoUrl = logoFile && await works(url(logoFile)) ? url(logoFile) : null;
  const bgs = [];
  for (const n of files.filter(n => !isLogo(n))) {
    const u = url(n);
    if (await works(u)) bgs.push(u);
  }

  // logos
  document.querySelectorAll('img.logo').forEach(img => {
    if (logoUrl) { img.src = logoUrl; img.hidden = false; }
    else { img.remove(); }
  });

  // fading picture backgrounds
  document.querySelectorAll('[data-pics]').forEach(el => {
    if (!bgs.length) return;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.isolation = 'isolate';

    const box = document.createElement('div');
    box.className = 'slidebox' + (el.dataset.pics === 'side' ? ' side' : '');
    bgs.forEach((u, i) => {
      const s = document.createElement('div');
      s.className = 'slide' + (i === 0 ? ' on' : '');
      s.style.backgroundImage = 'url("' + u + '")';
      box.appendChild(s);
    });
    el.prepend(box);

    if (bgs.length > 1) {
      let c = 0;
      setInterval(() => {
        const s = box.children;
        s[c].classList.remove('on');
        c = (c + 1) % s.length;
        s[c].classList.add('on');
      }, 5000);
    }
  });

  // yellow note on the dashboard if nothing could be loaded
  const note = document.getElementById('picnote');
  if (note && !bgs.length) {
    note.hidden = false;
    note.textContent = 'No background pictures could be loaded. Put bg1.webp, bg2.webp and bg3.webp in: ' + (dir || 'web/images');
  }
})();