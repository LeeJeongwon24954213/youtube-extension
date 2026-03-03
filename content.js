let isPressing = false;
let startY = 0;
let popup = null;

function init() {
    if (!chrome.runtime?.id) return;

    // 유튜브의 모든 가능한 좋아요 버튼 형태를 탐색
    const likeBtn = document.querySelector('#segmented-like-button button, ytd-toggle-button-renderer #button, .ytd-segmented-like-dislike-button-renderer button');
    const video = document.querySelector('video');

    if (!likeBtn || !video) return;

    if (!likeBtn.dataset.momentAttached) {
        likeBtn.dataset.momentAttached = "true";
        console.log("📍 모먼트 기능이 좋아요 버튼에 연결되었습니다.");

        // 1. 팝업 생성 함수 (body에 직접 붙여서 가려짐 방지)
        const createPopup = () => {
            if (popup) popup.remove();
            popup = document.createElement('div');
            popup.style.cssText = `
                position: fixed;
                bottom: 200px;
                left: 50%;
                transform: translateX(-50%);
                background: #ff0000;
                color: white;
                padding: 15px 25px;
                border-radius: 40px;
                font-size: 16px;
                font-weight: bold;
                z-index: 2147483647; /* 최상단 레이어 */
                pointer-events: none;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                display: block !important;
                opacity: 1 !important;
            `;
            popup.innerText = '⬆️ 위로 밀어서 구간 저장';
            document.body.appendChild(popup);
        };

        // 2. 이벤트 핸들러
        const handleStart = (e) => {
            isPressing = true;
            startY = e.pageY || (e.touches && e.touches[0].pageY);
            createPopup();
        };

        const handleMove = (e) => {
            if (!isPressing || !popup) return;
            const currentY = e.pageY || (e.touches && e.touches[0].pageY);
            const diff = startY - currentY;

            if (diff > 50) {
                popup.innerText = '✅ 지금 놓으면 저장!';
                popup.style.background = '#ffeb3b';
                popup.style.color = '#000';
                popup.dataset.ready = "true";
            } else {
                popup.innerText = '⬆️ 위로 밀어서 구간 저장';
                popup.style.background = '#ff0000';
                popup.style.color = '#fff';
                popup.dataset.ready = "false";
            }
        };

        const handleEnd = () => {
            if (isPressing && popup && popup.dataset.ready === "true") {
                saveMoment(video);
            }
            isPressing = false;
            if (popup) {
                popup.remove();
                popup = null;
            }
        };

        // 트랙패드 및 마우스 대응
        likeBtn.addEventListener('mousedown', handleStart);
        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleEnd);

        // 모바일 터치 대응
        likeBtn.addEventListener('touchstart', handleStart);
        window.addEventListener('touchmove', handleMove);
        window.addEventListener('touchend', handleEnd);
    }

    showMarkers(video);
    showQuickList(video);
}

function saveMoment(video) {
    const videoId = new URLSearchParams(window.location.search).get('v');
    const time = Math.floor(video.currentTime);
    const title = document.title;

    chrome.storage.local.get({ bookmarks: [] }, (data) => {
        const newList = [...data.bookmarks, { videoId, title, time, id: Date.now() }];
        chrome.storage.local.set({ bookmarks: newList }, () => {
            console.log("📍 저장 성공:", time);
        });
    });
}

// 마커 및 리스트 함수는 생략 (기존 기능 유지)
// ... 나머지 showMarkers, showQuickList 함수들 ...

setInterval(init, 2000);