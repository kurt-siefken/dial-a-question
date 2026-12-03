const list = document.querySelector('#list');
const newButton = document.querySelector('#new');
const copyButton = document.querySelector('#copy');
const status = document.querySelector('#status');
    
console.log("Rankable items:", pool.length.toLocaleString());

// Animation settings. Change these to tune the feel.
const FIRST_ROW_STEPS = 5;       // How many choices row 1 cycles through
const EXTRA_STEPS_PER_ROW = 7;   // Each later row rolls a little longer
const MIN_STEP_MS = 35;          // Fast scrolling speed
const SLOWDOWN_MS = 50;        // Extra time added near the final answer

let remainingPool = [];
let items = pool.slice(0, 5);
let dragged = null;
let spinning = false;

function randomChoice() {
  return pool[Math.floor(Math.random() * pool.length)];
}

function chooseFive() {
    const selected = [];

    while (selected.length < 5) {

        // Refill the pool when all entries have been used
        if (remainingPool.length === 0) {
            remainingPool = [...new Set(pool)];
        }

        // Pick a random entry from the remaining pool
        const index = Math.floor(Math.random() * remainingPool.length);
        const [choice] = remainingPool.splice(index, 1);

        // Prevent duplicates within the same round
        if (!selected.includes(choice)) {
            selected.push(choice);
        }
    }

    return selected;
}

function render() {
  list.replaceChildren();
  items.forEach((name, index) => {
    const li = document.createElement('li');
    li.className = 'item';
    li.draggable = !spinning;
    li.innerHTML = `
      <span class="number">${index + 1}.</span>
      <div class="reel-window">
        <div class="reel-track">
          <span class="name"></span>
          <span class="name namedouble" aria-hidden="true"></span>
        </div>
      </div>
      <div class="controls">
        <button class="move up" aria-label="Move up">↑</button>
        <button class="move down" aria-label="Move down">↓</button>
      </div>`;

    li.querySelectorAll('.name').forEach(el => el.textContent = name);
    li.querySelector('.up').disabled = spinning || index === 0;
    li.querySelector('.down').disabled = spinning || index === items.length - 1;
    li.querySelector('.up').onclick = () => move(index, index - 1);
    li.querySelector('.down').onclick = () => move(index, index + 1);

    li.addEventListener('dragstart', e => {
      if (spinning) { e.preventDefault(); return; }
      dragged = index;
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    li.addEventListener('dragend', () => {
      dragged = null;
      li.classList.remove('dragging');
    });
    li.addEventListener('dragover', e => {
      if (!spinning) e.preventDefault();
    });
    li.addEventListener('drop', e => {
      e.preventDefault();
      if (spinning || dragged === null || dragged === index) return;
      const [item] = items.splice(dragged, 1);
      items.splice(index, 0, item);
      dragged = null;
      render();
    });
    list.append(li);
  });
}

function move(from, to) {
  if (spinning) return;
  [items[from], items[to]] = [items[to], items[from]];
  render();
}

// Slide a new word upward into one row, then reset the reel invisibly.
async function rollOneStep(li, nextText, duration) {
  li.classList.add('spinning');
  const track = li.querySelector('.reel-track');
  const [current, incoming] = track.querySelectorAll('.name');
  incoming.textContent = nextText;

  const animation = track.animate(
    [{ transform: 'translateY(0)' }, { transform: 'translateY(-50%)' }],
    { duration, easing: 'ease-in-out' }
  );
  await animation.finished;
  current.textContent = nextText;
  li.classList.remove('spinning');
  // The track itself never moves, so resetting it causes no visual jump.
}

async function rollRow(li, finalAnswer, index) {
  const steps = FIRST_ROW_STEPS + index * EXTRA_STEPS_PER_ROW;
  const firstText = li.querySelector('.name').textContent;
  let previous = firstText;

  for (let step = 0; step < steps; step++) {
    const lastStep = step === steps - 1;
    let nextText = lastStep ? finalAnswer : randomChoice();
    // Prevent a visual non-change during cycling when possible.
    if (!lastStep && pool.length > 1) {
      while (nextText === previous) nextText = randomChoice();
    }
    const progress = step / Math.max(1, steps - 1);
    const duration = MIN_STEP_MS + SLOWDOWN_MS * progress ** 3;
    await rollOneStep(li, nextText, duration);
    previous = nextText;
  }
  li.classList.remove('rolling');
  li.classList.add('landed');
}

async function newRound() {
  if (spinning || pool.length < 5) return;
  spinning = true;
  newButton.disabled = true;
  copyButton.disabled = true;

  const selected = chooseFive();
  // Keep existing rows in place while they animate.
  const rows = [...list.querySelectorAll('.item')];
  rows.forEach(li => {
    li.draggable = false;
    li.classList.add('rolling');
    li.querySelectorAll('.move').forEach(btn => btn.disabled = true);
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items = selected;
  } else {
    await Promise.all(rows.map((li, i) => rollRow(li, selected[i], i)));
    items = selected;
  }

  spinning = false;
  newButton.disabled = false;
  copyButton.disabled = false;
  render();
}

newButton.onclick = newRound;
copyButton.onclick = async () => {
    const text = 'My ranking (best to worst):\n' + items.map((x,i) => `${i+1}. ${x}`).join('\n');
    try { await navigator.clipboard.writeText(text); status.textContent = 'Ranking copied!'; }
    catch { status.textContent = 'Clipboard unavailable. Try a local server or HTTPS.'; }
};

render();
newRound();