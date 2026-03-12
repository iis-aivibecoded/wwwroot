const target = "https://en.wikipedia.org/wiki/Cheese";
let seconds = 5;
const countEl = document.getElementById('count');
const stayBtn = document.getElementById('stay');
const progressFill = document.getElementById('progress-fill');

let cancelled = false;
const tick = () => {
  seconds--;
  if (countEl) countEl.textContent = String(seconds);
  if (progressFill) progressFill.style.transform = `scaleX(${seconds/5})`;
  if (seconds <= 0) {
    if (!cancelled) window.location.href = target;
    clearInterval(timer);
  }
};

stayBtn.addEventListener('click', () => {
  cancelled = true;
  stayBtn.disabled = true;
  stayBtn.textContent = "Staying";
});

// allow Escape key to cancel (keyboard accessibility)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') stayBtn.click();
});

const timer = setInterval(tick, 1000);

const audio = document.getElementById('bg-audio');
const audioToggle = document.getElementById('audio-toggle');
if (audio) {
  audio.volume = 0.6;
  audio.loop = true;
  audio.play().catch(() => {
    // Autoplay blocked — ensure toggle is visible (now visible by default)
    if (audioToggle) {
      audioToggle.hidden = false;
      audioToggle.addEventListener('click', () => {
        if (audio.paused) {
          audio.play();
          audioToggle.textContent = 'Pause music';
          audioToggle.setAttribute('aria-pressed', 'true');
        } else {
          audio.pause();
          audioToggle.textContent = 'Play music';
          audioToggle.setAttribute('aria-pressed', 'false');
        }
      });
    }
  });
  // update toggle state if autoplay succeeded
  if (!audio.paused && audioToggle) {
    audioToggle.textContent = 'Pause music';
    audioToggle.setAttribute('aria-pressed', 'true');
    audioToggle.addEventListener('click', () => {
      if (audio.paused) {
        audio.play();
        audioToggle.textContent = 'Pause music';
        audioToggle.setAttribute('aria-pressed', 'true');
      } else {
        audio.pause();
        audioToggle.textContent = 'Play music';
        audioToggle.setAttribute('aria-pressed', 'false');
      }
    });
  }
}