
const tracks = [
{
title:"Hasi (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
},
{
title:"Kesariya (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
},
{
title:"Apna Bana Le (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
},
{
title:"Raataan Lambiyan (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
},
{
title:"Heeriye (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
},
{
title:"Tum Hi Ho (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
},
{
title:"Kal Ho Naa Ho (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3"
},
{
title:"Tere Hawaale (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
},
{
title:"Shayad (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3"
},
{
title:"Kaise Hua (Demo)",
artist:"Bollywood Style",
src:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3"
}
];

const audio = document.getElementById('audio');
const player = document.getElementById('player');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const seek = document.getElementById('seek');
const volume = document.getElementById('volume');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const playlistEl = document.getElementById('playlist');
const deckStatus = document.getElementById('deckStatus');
const liveDot = document.getElementById('liveDot');
const autoplayToggle = document.getElementById('autoplayToggle');
const vuEl = document.getElementById('vu');

const ICON_PLAY = '<path d="M8 5v14l11-7z"/>';
const ICON_PAUSE = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';

let currentIndex = 0;

// build VU bars
for(let i=0;i<14;i++){
  const bar = document.createElement('span');
  vuEl.appendChild(bar);
}
const vuBars = vuEl.querySelectorAll('span');

function formatTime(sec){
  if(!isFinite(sec) || isNaN(sec)) return "0:00";
  const m = Math.floor(sec/60);
  const s = Math.floor(sec%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

function renderPlaylist(){
  playlistEl.querySelectorAll('.track').forEach(el => el.remove());
  tracks.forEach((track, i) => {
    const btn = document.createElement('button');
    btn.className = 'track' + (i === currentIndex ? ' active' : '');
    btn.innerHTML = `
      <span class="track-index">${(i+1).toString().padStart(2,'0')}</span>
      <span class="track-name">
        <div class="track-title">${track.title}</div>
        <div class="track-artist">${track.artist}</div>
      </span>
      <span class="track-dur" data-dur-for="${i}">--:--</span>
    `;
    btn.addEventListener('click', () => loadTrack(i, true));
    playlistEl.appendChild(btn);
  });
}

function updateActiveTrack(){
  playlistEl.querySelectorAll('.track').forEach((el, i) => {
    el.classList.toggle('active', i === currentIndex);
  });
}

function loadTrack(index, autoplay){
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  audio.src = track.src;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  seek.value = 0;
  updateActiveTrack();
  if(autoplay){
    audio.play().catch(()=>{});
  }
}

function setPlayingUI(isPlaying){
  player.classList.toggle('playing', isPlaying);
  playIcon.outerHTML = isPlaying
    ? `<svg id="playIcon" viewBox="0 0 24 24" fill="currentColor">${ICON_PAUSE}</svg>`
    : `<svg id="playIcon" viewBox="0 0 24 24" fill="currentColor">${ICON_PLAY}</svg>`;
  deckStatus.textContent = isPlaying ? 'PLAYING' : 'PAUSED';
  liveDot.classList.toggle('on', isPlaying);
  playBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
}

playBtn.addEventListener('click', () => {
  if(audio.paused){
    audio.play().catch(()=>{});
  } else {
    audio.pause();
  }
});

audio.addEventListener('play', () => setPlayingUI(true));
audio.addEventListener('pause', () => setPlayingUI(false));

prevBtn.addEventListener('click', () => loadTrack(currentIndex - 1, true));
nextBtn.addEventListener('click', () => loadTrack(currentIndex + 1, true));

audio.addEventListener('loadedmetadata', () => {
  seek.max = audio.duration || 0;
  durationEl.textContent = formatTime(audio.duration);
  const durEl = playlistEl.querySelector(`[data-dur-for="${currentIndex}"]`);
  if(durEl) durEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', () => {
  if(!isNaN(audio.duration)){
    seek.value = audio.currentTime;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    const pct = (audio.currentTime / audio.duration) * 100;
    seek.style.background = `linear-gradient(to right, var(--amber) ${pct}%, var(--line) ${pct}%)`;
  }
});

seek.addEventListener('input', () => {
  audio.currentTime = seek.value;
});

volume.addEventListener('input', () => {
  audio.volume = volume.value;
});
audio.volume = volume.value;

audio.addEventListener('ended', () => {
  if(autoplayToggle.checked){
    loadTrack(currentIndex + 1, true);
  } else {
    setPlayingUI(false);
  }
});

// fake VU meter animation driven by playback state
let vuTimer = null;
audio.addEventListener('play', () => {
  clearInterval(vuTimer);
  vuTimer = setInterval(() => {
    vuBars.forEach(bar => {
      const h = 20 + Math.random() * 80;
      bar.style.height = h + '%';
    });
  }, 120);
});
audio.addEventListener('pause', () => {
  clearInterval(vuTimer);
  vuBars.forEach(bar => bar.style.height = '20%');
});

renderPlaylist();
loadTrack(0, false);
