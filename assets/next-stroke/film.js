(() => {
  const player = document.querySelector('#portrait-film');
  const video = player.querySelector('video');
  const cover = player.querySelector('.film-cover');
  const label = cover.querySelector('.film-play-label');
  const shots = [...player.querySelectorAll('.film-shot')];
  const report = player.querySelector('.film-report-picture');
  const image = report.querySelector('img');
  const end = player.querySelector('.film-end');
  const notice = player.querySelector('.film-notice');
  const noticeText = notice.querySelector('[role="status"]');
  let pendingTime = null;
  let lastStart = 0;
  let request = 0;

  function markShot(time) {
    const current = shots.findLast(button => time >= Number(button.dataset.start));
    for (const button of shots) {
      if (button === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  }

  function start(time) {
    const token = ++request;
    lastStart = time;
    pendingTime = time;
    end.hidden = report.hidden = notice.hidden = true;
    video.controls = true;
    label.textContent = '正在载入…';
    if (!video.hasAttribute('src') || video.error) video.src = video.dataset.src;
    if (video.readyState >= 1) video.currentTime = time;
    markShot(time);
    // Initiate playback in the tap handler, including on a cold chapter jump in iOS.
    video.play().catch(error => {
      if (request !== token || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        cover.hidden = true;
        noticeText.textContent = '轻点播放器中的播放键继续。';
        notice.querySelector('button').hidden = true;
        notice.hidden = false;
      }
    });
  }

  video.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null) video.currentTime = pendingTime;
  });
  function syncPosition() {
    if (pendingTime !== null) {
      if (video.seeking || video.readyState < 2 || Math.abs(video.currentTime - pendingTime) > 1) return;
      pendingTime = null;
      cover.hidden = true;
    }
    markShot(video.currentTime);
  }
  for (const event of ['loadeddata', 'seeked', 'timeupdate', 'playing']) {
    video.addEventListener(event, syncPosition);
  }
  cover.addEventListener('click', () => {
    start(0);
    video.focus({preventScroll:true});
  });
  for (const button of shots) {
    button.addEventListener('click', () => {
      start(Number(button.dataset.start));
      const frame = video.getBoundingClientRect();
      if (frame.top < 0 || frame.bottom > innerHeight) video.scrollIntoView({block:'center'});
    });
  }
  video.addEventListener('ended', async () => {
    const token = request;
    video.controls = false;
    end.hidden = false;
    if (!image.hasAttribute('src')) image.src = image.dataset.src;
    try {
      await image.decode();
      if (token === request && video.ended) report.hidden = false;
    } catch { /* The final video frame is still on screen. */ }
  });
  end.querySelector('button').addEventListener('click', () => {
    start(0);
    video.focus({preventScroll:true});
  });
  video.addEventListener('error', () => {
    cover.hidden = true;
    noticeText.textContent = '短片载入失败，请检查局域网连接。';
    notice.querySelector('button').hidden = false;
    notice.hidden = false;
  });
  notice.querySelector('button').addEventListener('click', () => start(lastStart));
  window.addEventListener('pagehide', () => video.pause());
})();
