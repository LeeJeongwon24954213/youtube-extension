chrome.storage.local.get({ bookmarks: [] }, (data) => {
    const listDiv = document.getElementById('list');

    data.bookmarks.forEach(mark => {
        const item = document.createElement('div');
        item.className = 'item';

        const minutes = Math.floor(mark.time / 60);
        const seconds = mark.time % 60;
        const timeStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        item.innerHTML = `
      <span class="time">${timeStr}</span>
      <span class="title">${mark.title.substring(0, 25)}...</span>
    `;

        item.onclick = () => {
            // 클릭 시 해당 영상의 해당 시간으로 이동
            chrome.tabs.create({ url: `https://www.youtube.com/watch?v=${mark.videoId}&t=${mark.time}s` });
        };
        listDiv.appendChild(item);
    });
});