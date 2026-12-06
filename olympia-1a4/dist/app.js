const audio = document.querySelector('#narration');
const playButton = document.querySelector('#play');
const mouth = document.querySelector('.mascot-mouth');
const errorMessage = document.querySelector('#play-error');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let mouthFrame;

function animateMouth() {
  const position = audio.currentTime * narrationMouth.framesPerSecond;
  const index = Math.floor(position);
  const start = Number(narrationMouth.levels[index] ?? 0);
  const end = Number(narrationMouth.levels[index + 1] ?? 0);
  const openness = (start + (end - start) * (position - index)) / 9;
  mouth.style.opacity = 1 - openness;
  mouthFrame = requestAnimationFrame(animateMouth);
}

function closeMouth() {
  cancelAnimationFrame(mouthFrame);
  mouth.style.opacity = 1;
}

function updateButton(playing) {
  const label = playing ? 'Tạm dừng lời dẫn' : 'Phát lời dẫn';
  playButton.querySelector('use').setAttribute('href', playing ? '#pause-icon' : '#play-icon');
  playButton.setAttribute('aria-label', label);
  playButton.title = label;
}

playButton.addEventListener('click', async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }

  errorMessage.hidden = true;
  if (audio.error) audio.load();
  if (audio.ended) audio.currentTime = 0;
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') errorMessage.hidden = false;
  }
});

audio.addEventListener('play', () => updateButton(true));
audio.addEventListener('playing', () => {
  closeMouth();
  if (!reduceMotion.matches) animateMouth();
});
audio.addEventListener('waiting', closeMouth);
for (const event of ['pause', 'ended', 'error']) {
  audio.addEventListener(event, () => {
    updateButton(false);
    closeMouth();
  });
}
reduceMotion.addEventListener('change', () => {
  closeMouth();
  if (!reduceMotion.matches && !audio.paused && audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) animateMouth();
});
