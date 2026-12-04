// ------------------------------------------------------------
    // ANIMATION SETTINGS: Easy to tweak.
    // ------------------------------------------------------------
    const MIN_ENTRIES_PER_SPIN = 7;
    const MAX_ENTRIES_PER_SPIN = 10;
    const SPIN_DURATION_MS = 1550;

    const slot = document.getElementById("slot");
    const reel = document.getElementById("reel");
    const spinButton = document.getElementById("spinButton");
    const announcement = document.getElementById("announcement");

    let currentSentence = "Press SPIN to get started!";
    let spinning = false;

    console.log("Total scenarios:", sentences.length.toLocaleString());

    // Fisher-Yates shuffle, without modifying your original sentence pool.
    function shuffle(items) {
      const result = [...items];
      for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
      }
      return result;
    }

    function pickEntries(count) {
      // Prefer unique entries, and avoid immediately landing on the old result.
      const available = sentences.filter(text => text !== currentSentence);
      if (!available.length) return sentences.length ? [sentences[0]] : [];

      const result = [];
      while (result.length < count) {
        const batch = shuffle(available);
        for (const entry of batch) {
          if (result.length >= count) break;
          if (entry !== result[result.length - 1]) result.push(entry);
        }
        // Supports a small pool too, although 10+ entries is ideal.
        if (available.length === 1 && result.length < count) {
          result.push(available[0]);
        }
      }
      return result;
    }

    function createSentence(text) {
      const element = document.createElement("div");
      element.className = "sentence";
      element.textContent = text;
      return element;
    }

    // Starts fast, then eases into its final position.
    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function animateReel(from, to, duration) {
      return new Promise(resolve => {
        const start = performance.now();
        function frame(now) {
          const elapsed = Math.min((now - start) / duration, 1);
          const offset = from + (to - from) * easeOutCubic(elapsed);
          reel.style.transform = `translateY(${offset}px)`;
          if (elapsed < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
    }

    async function spin() {
      resetRating();

      if (spinning || !sentences.length) return;
      spinning = true;
      spinButton.disabled = true;
      announcement.textContent = "";

      const count = MIN_ENTRIES_PER_SPIN +
        Math.floor(Math.random() * (MAX_ENTRIES_PER_SPIN - MIN_ENTRIES_PER_SPIN + 1));
      const winner = pickWinner();
      const choices = pickEntries(count - 1);
      choices.push(winner);

      // The strip is built in reverse order. We start at the bottom
      // (showing the old sentence), then slide the strip DOWN until the
      // final result at the very top is centered in the window.
      reel.replaceChildren(...[...choices].reverse().map(createSentence), createSentence(currentSentence));
      const height = slot.clientHeight;
      const startOffset = -choices.length * height;
      reel.style.transform = `translateY(${startOffset}px)`;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        reel.style.transform = "translateY(0)";
      } else {
        await animateReel(startOffset, 0, SPIN_DURATION_MS);
      }

      currentSentence = winner;
      // Keep just the winning entry, so the DOM stays tiny between spins.
      reel.replaceChildren(createSentence(currentSentence));
      reel.style.transform = "translateY(0)";
      announcement.textContent = `Selected: ${currentSentence}`;
      spinning = false;
      spinButton.disabled = true;

    }

    spinButton.addEventListener("click", spin);


let remainingWinners = [];

function pickWinner() {
    if (!remainingWinners.length) {
        remainingWinners = shuffle([...new Set(sentences)]);
    }

    return remainingWinners.pop();
}



// ------------------------------------------------------------
    // SLIDER
    // ------------------------------------------------------------


const slider = document.getElementById("ratingSlider");
const ratingValue = document.getElementById("ratingValue");


let hasRated = false;

function resetRating() {
    hasRated = false;
    ratingValue.textContent = "";
    slider.value = 0;
    
}

slider.addEventListener("input", () => {
    hasRated = true;
    ratingValue.textContent = slider.value;
    spinButton.disabled = false;
});
