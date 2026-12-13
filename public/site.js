// Keep bookmarks to the original portfolio working.
const previousSections = new Map([
  ['#aboutMe', '#about'],
  ['#workExperiences', '#career'],
  ['#blogs', '#writing'],
]);
const section = previousSections.get(location.hash);
if (section) {
  history.replaceState(null, '', section);
  document.querySelector(section).scrollIntoView({behavior: 'instant'});
}

const themeButton = document.querySelector('#theme');
const reader = document.querySelector('#reader');
const article = reader.querySelector('article');
const closeButton = reader.querySelector('#close');
let returnLink;

const scene = document.querySelector('.scene');
const smoke = scene.querySelector('.smoke');
const cue = scene.querySelector('.jutsu span');
const portrait = scene.querySelector('.photo img');

function showPortrait(photo) {
  scene.dataset.view = photo ? 'photo' : 'ninja';
  cue.textContent = photo ? 'Show ninja' : 'Show photo';
  scene.setAttribute('aria-label', photo
    ? 'Show ninja. Currently showing Yuya hiking in the mountains.'
    : 'Show photo of Yuya');
}

function smokeBurst() {
  // A tight center and two spreading rings cover the change of image.
  for (const [count, radius] of [[1, 0], [6, 51], [10, 93]]) {
    for (let i = 0; i < count; i++) {
      const angle = 2 * Math.PI * i / count;
      const puff = document.createElement('i');
      puff.style.setProperty('--x', Math.cos(angle) * radius + '%');
      puff.style.setProperty('--y', Math.sin(angle) * radius * .63 + '%');
      smoke.append(puff);
    }
  }
}

async function changePortrait() {
  if (scene.hasAttribute('aria-busy')) return;
  scene.setAttribute('aria-busy', 'true');
  const photo = scene.dataset.view !== 'photo';
  try {
    if (photo) await portrait.decode();
    if (jutsuEnabled()) {
      smokeBurst();
      await new Promise(resolve => setTimeout(resolve, 210));
    }
    showPortrait(photo);
    if (smoke.childElementCount) await new Promise(resolve => setTimeout(resolve, 560));
  } catch {
    cue.textContent = 'Retry photo';
    scene.setAttribute('aria-label', 'Retry loading Yuya’s photo');
    portrait.src = portrait.src;
  } finally {
    smoke.replaceChildren();
    scene.removeAttribute('aria-busy');
    scene.classList.add('ready');
  }
}

// Wait for the first visit to the hero, even when someone opens a deep link.
let revealTimer;
let heroObserver;
function revealPhoto() {
  clearTimeout(revealTimer);
  heroObserver?.disconnect();
  changePortrait();
}

scene.addEventListener('click', revealPhoto);
if (jutsuEnabled() && 'IntersectionObserver' in window) {
  heroObserver = new IntersectionObserver(([entry]) => {
    clearTimeout(revealTimer);
    if (entry.intersectionRatio >= .35) revealTimer = setTimeout(revealPhoto, 1600);
  }, {threshold: .35});
  heroObserver.observe(scene);
} else {
  revealPhoto();
}

function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  themeButton.title = dark ? 'Switch to day' : 'Switch to night';
  themeButton.setAttribute('aria-label', themeButton.title);
}

try {
  applyTheme(localStorage.getItem('yuya-theme') === 'night');
} catch {
  applyTheme(false);
}
themeButton.addEventListener('click', () => {
  const dark = !document.documentElement.classList.contains('dark');
  applyTheme(dark);
  try {
    localStorage.setItem('yuya-theme', dark ? 'night' : 'day');
  } catch {
    // Keep the current theme for this visit when storage is unavailable.
  }
});

function updateReader() {
  const template = document.getElementById(location.hash.slice(1));
  if (!(template instanceof HTMLTemplateElement)) {
    if (reader.open) reader.close();
    document.title = 'Yuya Satake · Software Engineer';
    return;
  }
  returnLink = document.querySelector('a[href="#' + template.id + '"]');
  document.querySelector('#reader-kind').textContent = 'Yuya Satake · ' + (template.dataset.kind || 'Writing');
  article.replaceChildren(template.content.cloneNode(true));
  document.title = article.querySelector('h1').textContent + ' · Yuya Satake';
  reader.showModal();
  const paper = reader.querySelector('.paper');
  paper.scrollTop = 0;
  reader.style.setProperty('--page-height', paper.offsetHeight + 'px');
}

function dismiss() {
  history.replaceState(null, '', '#' + returnLink.closest('section').id);
  updateReader();
  returnLink?.focus({preventScroll:true});
  if (returnLink.getBoundingClientRect().top > innerHeight || returnLink.getBoundingClientRect().bottom < 0) {
    returnLink.scrollIntoView({block:'center'});
  }
}

article.addEventListener('click', event => {
  const choice = event.target.closest('.case-example button');
  if (!choice) return;
  const example = choice.closest('.case-example');
  const results = example.querySelectorAll('[aria-live] p');
  example.querySelectorAll('button').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(button === choice));
    results[i].hidden = button !== choice;
  });
});

closeButton.addEventListener('click', dismiss);
reader.addEventListener('click', event => {
  if (event.target === reader) dismiss();
});
reader.addEventListener('cancel', event => {
  event.preventDefault();
  dismiss();
});
window.addEventListener('hashchange', updateReader);
updateReader();
