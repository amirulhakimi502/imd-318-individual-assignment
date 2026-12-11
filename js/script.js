/* ==========================================================================
   1. CONFIGURATION
   ========================================================================== */
const BIRTH_MONTH = 9; // 1 = January, 12 = December
const BIRTH_DAY = 17;

/* ==========================================================================
   2. LIVE CLOCK & TIME-BASED GREETING
   ========================================================================== */
const updateClockAndGreeting = () => {
  const now = new Date();
  const clockEl = document.getElementById('clock');
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString();
  }

  const greetEl = document.getElementById('greet');
  if (greetEl) {
    const h = now.getHours();
    let msg = 'Good night';
    if (h >= 5 && h < 12) msg = 'Good morning';
    else if (h >= 12 && h < 18) msg = 'Good afternoon';
    else if (h >= 18 && h < 22) msg = 'Good evening';
    greetEl.textContent = `${msg}, and welcome.`;
  }
};

updateClockAndGreeting();
setInterval(updateClockAndGreeting, 1000);

/* ==========================================================================
   3. PAGE SEARCH & NAVIGATION HINTS
   ========================================================================== */
const searchInput = document.getElementById('search');
if (searchInput) {
  searchInput.onchange = e => {
    const query = e.target.value.trim().toLowerCase();
    const link = [...document.querySelectorAll('.menu a')]
      .find(a => a.textContent.toLowerCase().includes(query));

    if (link && query) {
      location.href = link.href;
    } else {
      e.target.setCustomValidity('No page found');
      e.target.reportValidity();
      e.target.setCustomValidity('');
    }
  };
}

// Command hint in the bottom corner
const hint = document.body.appendChild(document.createElement('div'));
hint.id = 'hint';
document.querySelectorAll('.menu a').forEach(a => {
  a.onmouseenter = a.onfocus = () => {
    hint.textContent = 'Open ' + a.textContent;
  };
});

/* ==========================================================================
   4. PAGE SETUP, CUT-OUT TITLE & BIRTHDAY COUNTDOWN
   ========================================================================== */
// Assign page-specific body class
const pageName = location.pathname.split('/').pop().replace('.html', '') || 'index';
document.body.classList.add('page-' + pageName);

// Cut-out lettering for the page title
const title = document.querySelector('h1');
if (title) {
  title.setAttribute('aria-label', title.textContent);
  title.innerHTML = [...title.textContent]
    .map(c => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`)
    .join('');
}

// Birthday countdown on the home page
const greetEl = document.getElementById('greet');
if (greetEl) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(today.getFullYear(), BIRTH_MONTH - 1, BIRTH_DAY);
  if (next < today) next.setFullYear(today.getFullYear() + 1);

  const days = Math.round((next - today) / 86400000);
  const note = document.createElement('p');
  note.className = 'count';
  note.innerHTML = days === 0
    ? '<mark>Today is my birthday!</mark>'
    : `<mark>${days}</mark> ${days === 1 ? 'day' : 'days'} until my birthday.`;
  greetEl.after(note);
}

// Abbreviation pop-up tooltips
document.querySelectorAll('abbr[title]').forEach(a => {
  a.dataset.full = a.title;
  a.setAttribute('aria-label', `${a.textContent}, ${a.title}`);
  a.removeAttribute('title');
  a.tabIndex = 0;
});

/* ==========================================================================
   5. FLOATING DOCK (MUSIC, ACCESSIBILITY & BACK TO TOP)
   ========================================================================== */
const dock = document.body.appendChild(document.createElement('div'));
dock.className = 'dock';
dock.innerHTML = `
  <div class="panel" hidden>
    <button data-mode="big">Larger text</button>
    <button data-mode="plain">Text only</button>
  </div>
  <button class="round" id="access" aria-label="Accessibility options" title="Accessibility options" aria-expanded="false">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2"/><path d="M3 7l9 1.5L21 7l.4 2-6.4 1.5V14l2.5 7.5-2 .7L12 15.5l-3.5 6.7-2-.7L9 14v-3.5L2.6 9z"/></svg>
  </button>
  <button class="round" id="top" aria-label="Back to top" title="Back to top">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 10h-5.5v6h-7v-6H3z"/></svg>
  </button>`;

const panel = dock.querySelector('.panel');
dock.querySelector('#access').onclick = e => {
  panel.hidden = !panel.hidden;
  e.currentTarget.setAttribute('aria-expanded', !panel.hidden);
};
panel.querySelectorAll('button').forEach(b => {
  b.onclick = () => document.body.classList.toggle(b.dataset.mode);
});
dock.querySelector('#top').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

// Background Music Controller
const music = new Audio('media/bgm.mp3');
music.loop = true;
music.volume = 0.35;
let musicOn = true;

try {
  musicOn = localStorage.getItem('music') !== 'off';
  music.currentTime = Number(sessionStorage.getItem('musicTime')) || 0;
} catch (e) {}

const musicBtn = document.createElement('button');
musicBtn.className = 'round';
musicBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3l11-2v15a3.5 3 0 1 1-2-2.7V6l-7 1.3V19a3.5 3 0 1 1-2-2.7z"/></svg>';
dock.prepend(musicBtn);

const updateMusicBtn = () => {
  musicBtn.classList.toggle('off', music.paused);
  const label = music.paused ? 'Play music' : 'Pause music';
  musicBtn.setAttribute('aria-label', label);
  musicBtn.title = label;
};

music.onplay = music.onpause = updateMusicBtn;
updateMusicBtn();

const startMusic = () => {
  if (musicOn) music.play().catch(() => {});
};
startMusic();

['pointerdown', 'keydown'].forEach(type =>
  addEventListener(type, e => {
    if (!musicBtn.contains(e.target)) startMusic();
  }, { once: true })
);

musicBtn.onclick = () => {
  musicOn = music.paused;
  musicOn ? startMusic() : music.pause();
  try { localStorage.setItem('music', musicOn ? 'on' : 'off'); } catch (e) {}
};

addEventListener('pagehide', () => {
  try { sessionStorage.setItem('musicTime', music.currentTime); } catch (e) {}
});

document.querySelectorAll('video').forEach(v => {
  v.onplay = () => music.pause();
  v.onpause = v.onended = startMusic;
});

/* ==========================================================================
   6. VISUAL EFFECTS (WIPE, BUBBLES & LETTER DROP)
   ========================================================================== */
const addFx = cls => {
  const d = document.body.appendChild(document.createElement('div'));
  d.className = cls;
  d.setAttribute('aria-hidden', 'true');
  return d;
};

addFx('wipe');

for (let i = 0; i < 18; i++) {
  const s = addFx('bubble').style;
  s.left = `${Math.random() * 100}vw`;
  s.width = s.height = `${6 + Math.random() * 20}px`;
  s.animationDuration = `${8 + Math.random() * 10}s`;
  s.animationDelay = `${-Math.random() * 18}s`;
}

document.querySelectorAll('h1 span').forEach((s, i) => {
  s.style.animationDelay = `${i * 0.06}s`;
});
