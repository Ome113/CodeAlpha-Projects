const audio = document.getElementById('audio');
  const title = document.getElementById('title');
  const artist = document.getElementById('artist');
  const cover = document.getElementById('cover');
  const playBtn = document.getElementById('play');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const progressContainer = document.getElementById('progress-container');
  const progress = document.getElementById('progress');
  const currentTimeEl = document.getElementById('current-time');
  const durationEl = document.getElementById('duration');
  const volumeSlider = document.getElementById('volume');

  // ===== Fetch Songs from API =====
  async function fetchSongs() {
    // Example API: Free Music Archive (FMA) demo endpoint
    // Replace with a real API and key if needed
    const response = await fetch('https://archive.org/advancedsearch.php?q=mediatype:(audio)+AND+collection:(etree)&fl[]=identifier,title,creator,downloads&sort[]=downloads+desc&rows=10&page=1&output=json');
    const data = await response.json();
    // Map API data to song objects
    return data.response.docs.map(doc => ({
      title: doc.title || 'Unknown Title',
      artist: doc.creator || 'Unknown Artist',
      src: `https://archive.org/download/${doc.identifier}/${doc.identifier}_64kb.mp3`,
      cover: 'https://archive.org/services/img/' + doc.identifier // Archive.org cover image
    }));
  }

  let songs = [];
  let songIndex = 0;

  // ===== Load Song =====
  function loadSong(index) {
    const song = songs[index];
    title.textContent = song.title;
    artist.textContent = song.artist;
    audio.src = song.src;
    cover.src = song.cover;
    cover.style.display = 'block'; // Ensure cover is visible
  }

  // ===== Play Song =====
  function playSong() {
    audio.play();
    playBtn.textContent = '⏸️';
  }

  // ===== Pause Song =====
  function pauseSong() {
    audio.pause();
    playBtn.textContent = '▶️';
  }

  // ===== Toggle Play/Pause =====
  playBtn.addEventListener('click', () => {
    const isPlaying = !audio.paused;
    if (isPlaying) pauseSong(); else playSong();
  });

  // ===== Next / Previous =====
  nextBtn.addEventListener('click', nextSong);
  prevBtn.addEventListener('click', prevSong);

  function nextSong() {
    songIndex = (songIndex + 1) % songs.length;
    loadSong(songIndex);
    playSong();
  }

  function prevSong() {
    songIndex = (songIndex - 1 + songs.length) % songs.length;
    loadSong(songIndex);
    playSong();
  }

  // ===== Progress Bar =====
  audio.addEventListener('timeupdate', updateProgress);

  function updateProgress(e) {
    const { currentTime, duration } = e.srcElement;
    const progressPercent = (currentTime / duration) * 100;
    progress.style.width = `${progressPercent}%`;

    // Update times
    currentTimeEl.textContent = formatTime(currentTime);
    durationEl.textContent = duration ? formatTime(duration) : '0:00';
  }

  function formatTime(time) {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  progressContainer.addEventListener('click', (e) => {
    const width = progressContainer.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    audio.currentTime = (clickX / width) * duration;
  });

  // ===== Volume Control =====
  volumeSlider.addEventListener('input', (e) => {
    audio.volume = e.target.value;
  });

  // ===== Autoplay Next Song =====
  audio.addEventListener('ended', nextSong);

  // ===== Playlist Card UI =====
  // Create Playlist Button
  const playlistBtn = document.createElement('button');
  playlistBtn.id = 'show-playlist-btn';
  playlistBtn.textContent = 'Show Playlist';
  playlistBtn.style.position = 'fixed';
  playlistBtn.style.bottom = '32px';
  playlistBtn.style.right = '32px';
  playlistBtn.style.zIndex = '1001';
  playlistBtn.style.padding = '12px 24px';
  playlistBtn.style.background = '#222';
  playlistBtn.style.color = '#fff';
  playlistBtn.style.border = 'none';
  playlistBtn.style.borderRadius = '8px';
  playlistBtn.style.fontSize = '1rem';
  playlistBtn.style.cursor = 'pointer';
  document.body.appendChild(playlistBtn);

  // Create Playlist Card (hidden by default)
  const playlistCard = document.createElement('div');
  playlistCard.id = 'playlist-card';
  playlistCard.style.display = 'none';
  playlistCard.style.position = 'fixed';
  playlistCard.style.top = '20%';
  playlistCard.style.left = '50%';
  playlistCard.style.transform = 'translate(-50%, 0)';
  playlistCard.style.background = '#fff';
  playlistCard.style.boxShadow = '0 2px 16px rgba(0,0,0,0.25)';
  playlistCard.style.padding = '32px 40px';
  playlistCard.style.borderRadius = '16px';
  playlistCard.style.zIndex = '1000';
  playlistCard.style.minWidth = '320px';
  playlistCard.innerHTML = `
    <h2 style="margin-top:0;text-align:center;">Playlist</h2>
    <div id="playlist-categories" style="display:flex;gap:24px;justify-content:center;margin-bottom:16px;">
      <button class="playlist-category" style="padding:8px 16px;border-radius:6px;border:none;background:#eee;cursor:pointer;">Artiste</button>
      <button class="playlist-category" style="padding:8px 16px;border-radius:6px;border:none;background:#eee;cursor:pointer;">Album</button>
      <button class="playlist-category" style="padding:8px 16px;border-radius:6px;border:none;background:#eee;cursor:pointer;">Songs</button>
    </div>
    <div id="playlist-content" style="min-height:60px;text-align:center;color:#666;font-size:1rem;">Select a category above</div>
    <button id="close-playlist-card" style="margin-top:24px;padding:8px 20px;border:none;background:#222;color:#fff;border-radius:6px;cursor:pointer;">Close</button>
  `;
  document.body.appendChild(playlistCard);

  // Toggle Playlist Card
  playlistBtn.addEventListener('click', () => {
    playlistCard.style.display = playlistCard.style.display === 'none' ? 'block' : 'none';
  });

  // Close button for card
  playlistCard.querySelector('#close-playlist-card').addEventListener('click', () => {
    playlistCard.style.display = 'none';
  });

  // Category click handlers
  const playlistContent = playlistCard.querySelector('#playlist-content');
  const categories = playlistCard.querySelectorAll('.playlist-category');
  categories[0].addEventListener('click', () => {
    // Artiste
    const artists = [...new Set(songs.map(s => s.artist))];
    playlistContent.innerHTML = artists.length ? artists.map(a => `<div>${a}</div>`).join('') : 'No artists found.';
  });
  categories[1].addEventListener('click', () => {
    // Album (not available in current API, so show placeholder)
    playlistContent.innerHTML = 'Album info not available.';
  });
  categories[2].addEventListener('click', () => {
    // Songs
    playlistContent.innerHTML = songs.length ? songs.map(s => `<div>${s.title}</div>`).join('') : 'No songs found.';
  });

  // ===== Initialize Player with API Songs =====
  (async function initPlayer() {
    songs = await fetchSongs();
    if (songs.length === 0) {
      title.textContent = 'No songs found';
      return;
    }
    loadSong(songIndex);
  })();