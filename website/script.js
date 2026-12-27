(function () {
  const body = document.body;
  const progressBar = document.getElementById('progressBar');
  const beatNav = document.querySelector('.beat-nav');
  const navButtons = Array.from(document.querySelectorAll('.beat-nav button[data-target]'));
  const beats = Array.from(document.querySelectorAll('.beat'));
  const themeToggle = document.getElementById('themeToggle');
  const highlightToggle = document.getElementById('toggleHighlights');
  const annotationToggle = document.getElementById('toggleAnnotations');
  const copyButton = document.getElementById('copyRewrite');
  const copyStatus = document.getElementById('copyStatus');
  let currentActive = null;

  function updateNavEdges() {
    if (!beatNav) return;
    const max = beatNav.scrollWidth - beatNav.clientWidth;
    beatNav.classList.toggle('at-start', beatNav.scrollLeft <= 2);
    beatNav.classList.toggle('at-end', beatNav.scrollLeft >= max - 2);
  }

  function revealButton(button) {
    if (!beatNav) return;
    const pad = 28;
    const left = button.offsetLeft - pad;
    const right = button.offsetLeft + button.offsetWidth + pad;
    if (left < beatNav.scrollLeft) {
      beatNav.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    } else if (right > beatNav.scrollLeft + beatNav.clientWidth) {
      beatNav.scrollTo({ left: right - beatNav.clientWidth, behavior: 'smooth' });
    }
  }

  function setActiveBeat(id) {
    if (id !== currentActive) {
      currentActive = id;
      const activeButton = navButtons.find((button) => button.dataset.target === id);
      if (activeButton) revealButton(activeButton);
    }
    navButtons.forEach((button) => {
      const active = button.dataset.target === id;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    beats.forEach((beat) => beat.classList.toggle('is-active', beat.id === id));
  }

  beatNav.addEventListener('scroll', updateNavEdges, { passive: true });

  navButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.target);
      if (!target) return;
      setActiveBeat(button.dataset.target);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  let ticking = false;
  function updateScrollState() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.width = (ratio * 100).toFixed(2) + '%';

    let nearest = beats[0];
    const marker = window.scrollY + 170;
    beats.forEach((beat) => {
      if (beat.offsetTop <= marker) nearest = beat;
    });
    if (nearest) setActiveBeat(nearest.id);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollState);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', () => { updateScrollState(); updateNavEdges(); });
  updateScrollState();
  updateNavEdges();

  function applyTheme(theme) {
    body.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    themeToggle.title = theme === 'light' ? 'Dim house lights' : 'Raise house lights';
  }

  let storedTheme = 'dark';
  try { storedTheme = localStorage.getItem('hb-theme') || 'dark'; } catch (e) {}
  applyTheme(storedTheme === 'light' ? 'light' : 'dark');

  themeToggle.addEventListener('click', () => {
    const next = body.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('hb-theme', next); } catch (e) {}
  });

  highlightToggle.addEventListener('change', () => {
    body.classList.toggle('hide-highlights', !highlightToggle.checked);
  });

  annotationToggle.addEventListener('change', () => {
    body.classList.toggle('hide-annotations', !annotationToggle.checked);
  });

  copyButton.addEventListener('click', async () => {
    const source = document.getElementById('rewriteText');
    const text = Array.from(source.querySelectorAll('p'))
      .map((paragraph) => paragraph.textContent.trim())
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = 'Copied to clipboard.';
    } catch (e) {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        copyStatus.textContent = 'Copied to clipboard.';
      } catch (err) {
        copyStatus.textContent = 'Copy unavailable — select the passage manually.';
      }
      document.body.removeChild(temp);
    }

    window.setTimeout(() => { copyStatus.textContent = ''; }, 2600);
  });
})();
