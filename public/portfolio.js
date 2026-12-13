const tabs = [...document.querySelectorAll('.project-tabs button')];
function selectProject(tab, fromLink = false) {
  for (const button of tabs) {
    const selected = button === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
  }
  if (!fromLink) {
    tab.focus({preventScroll: true});
    history.replaceState(null, '', '#' + tab.id);
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectProject(tab));
  tab.addEventListener('keydown', event => {
    const destination = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    selectProject(tabs[destination]);
  });
});

// Select the right project when someone opens a shared link.
function followProjectLink() {
  const tab = tabs.find(button => location.hash === '#' + button.id);
  if (tab) selectProject(tab, true);
}
window.addEventListener('hashchange', followProjectLink);
followProjectLink();

for (const note of document.querySelectorAll('.design-note')) {
  const choices = note.querySelectorAll('.choices button');
  const paths = note.querySelectorAll('.paths > div');
  choices.forEach((choice, index) => {
    choice.addEventListener('click', () => {
      choices.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(index === i));
        paths[i].hidden = index !== i;
      });
    });
  });
}

const preview = document.querySelector('#screen-preview');
const screenshot = preview.querySelector('img');
document.querySelectorAll('[data-screen]').forEach(button => {
  button.addEventListener('click', () => {
    const tab = document.getElementById(button.closest('.project').getAttribute('aria-labelledby'));
    const project = tab.querySelector('b').textContent;
    preview.querySelector('#screen-title').textContent = project + ' · Original screenshot';
    screenshot.src = button.dataset.screen;
    screenshot.alt = project + ' home screen';
    preview.showModal();
  });
});
preview.querySelector('button').addEventListener('click', () => preview.close());
preview.addEventListener('click', event => {
  if (event.target === preview) preview.close();
});

const example = document.querySelector('#example');
const phrases = [
  example.innerHTML,
  '<strong>on the fence</strong><p>“I’m still <em>on the fence</em> about moving downtown.”</p><p lang="ja">「街の中心部に引っ越すか、まだ迷ってるんだ。」</p>',
  '<strong>call it a day</strong><p>“We fixed the last bug. Let’s <em>call it a day</em>.”</p><p lang="ja">「最後のバグも直ったし、今日はここまでにしよう。」</p>',
];
let phraseIndex = 0;
document.querySelector('#next-phrase').addEventListener('click', () => {
  phraseIndex = (phraseIndex + 1) % phrases.length;
  example.innerHTML = phrases[phraseIndex];
  document.querySelector('#card-count').textContent = (phraseIndex + 1) + ' / ' + phrases.length;
});

const roleChoices = document.querySelectorAll('.roles button');
const rights = document.querySelectorAll('.rights span');
const reviewerOptions = document.querySelectorAll('#roles .choices button');
function showRole(selected) {
  roleChoices.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
  const reviewerCanEdit = reviewerOptions[1].getAttribute('aria-pressed') === 'true';
  rights.forEach((right, i) => {
    const allowed = selected === roleChoices[1] || i === 0 || (i === 2 && reviewerCanEdit);
    right.classList.toggle('allowed', allowed);
    right.textContent = allowed ? 'Allowed' : 'Restricted';
  });
}
roleChoices.forEach(button => button.addEventListener('click', () => showRole(button)));
reviewerOptions.forEach(button => button.addEventListener('click', () => showRole(roleChoices[0])));
showRole(roleChoices[0]);

const keys = [...document.querySelectorAll('.keys button')];
const targetKey = document.querySelector('#prompt-key');
const gameMessage = document.querySelector('#game-message');
const keyCount = document.querySelector('#key-count');
const restart = document.querySelector('#restart');
const roundLength = 10;
let correct = 0;
let attempts = 0;
let startTime = 0;

function nextKey() {
  const available = keys.filter(key => key.textContent !== targetKey.textContent);
  targetKey.textContent = available[Math.floor(Math.random() * available.length)].textContent;
}

function playKey(key) {
  if (correct === roundLength) return;
  if (!attempts) startTime = performance.now();
  attempts++;
  if (targetKey.textContent !== key) {
    gameMessage.textContent = 'Try the same symbol again';
    return;
  }
  correct++;
  keyCount.textContent = correct + ' / ' + roundLength;
  if (correct === roundLength) {
    const seconds = (performance.now() - startTime) / 1000;
    targetKey.textContent = 'Done!';
    gameMessage.textContent = (correct / seconds).toFixed(1) + ' keys/sec · ' + Math.floor(100 * correct / attempts) + '% accuracy';
    restart.textContent = 'Play again';
    return;
  }
  gameMessage.textContent = 'Match the next symbol';
  nextKey();
}

keys.forEach(button => button.addEventListener('click', () => playKey(button.textContent)));
document.querySelector('#personal-projects').addEventListener('keydown', event => {
  if (document.querySelector('#typing').hidden || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
  if (!keys.some(button => button.textContent === event.key)) return;
  event.preventDefault();
  playKey(event.key);
});
restart.addEventListener('click', () => {
  correct = 0;
  attempts = 0;
  nextKey();
  keyCount.textContent = '0 / ' + roundLength;
  restart.textContent = 'Restart round';
  gameMessage.textContent = 'Match the symbol to start';
});
