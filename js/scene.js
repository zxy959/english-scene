// ========== 场景详情页：圆点热区（原版样式）+ 发音 + 收藏 ==========
const urlParams = new URLSearchParams(window.location.search);
const sceneId = urlParams.get('id');
// 从随机入口进入时带 from=random，返回按钮据此回首页；普通进入回选择页
const fromRandom = urlParams.get('from') === 'random';
let currentScene = null;
let currentHotspot = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!sceneId) {
        alert('请从场景选择页进入');
        window.location.href = 'select.html';
        return;
    }

    loadScenes('../data/scenes.json').then(() => {
        currentScene = findScene(sceneId);
        if (!currentScene) {
            alert('未找到该场景');
            window.location.href = 'select.html';
            return;
        }
        renderScene(currentScene);
    }).catch(err => {
        console.error('加载失败:', err);
        alert('数据加载失败');
    });

    const backBtn = document.getElementById('backToSelectBtn');
    // 随机进入时，返回按钮文案改为"返回首页"，与跳转目标一致
    if (fromRandom) backBtn.textContent = '← 返回首页';
    backBtn.addEventListener('click', () => {
        window.location.href = fromRandom ? '../index.html' : 'select.html';
    });
    document.getElementById('favBtn').addEventListener('click', () => {
        window.location.href = 'favorites.html';
    });

    // 单词列表弹窗
    document.getElementById('wordListBtn').addEventListener('click', openWordList);
    document.getElementById('closeWordList').addEventListener('click', closeWordList);
    document.getElementById('wordListPopup').addEventListener('click', (e) => {
        if (e.target.id === 'wordListPopup') closeWordList();
    });

    // 弹窗交互
    document.getElementById('closePopup').addEventListener('click', closePopup);
    document.getElementById('popup').addEventListener('click', (e) => {
        if (e.target.id === 'popup') closePopup();
    });
    document.getElementById('speakWord').addEventListener('click', () => {
        if (currentHotspot) Speech.speak(currentHotspot.word);
    });
    document.getElementById('speakSentence').addEventListener('click', () => {
        if (currentHotspot) Speech.speak(currentHotspot.sentence);
    });
    document.getElementById('favToggle').addEventListener('click', () => {
        if (!currentHotspot) return;
        const fav = Favorites.toggle({
            sceneId: currentScene.id,
            sceneName: currentScene.name,
            icon: currentScene.icon,
            type: currentScene.type,
            word: currentHotspot.word,
            phonetic: currentHotspot.phonetic,
            chinese: currentHotspot.chinese,
            sentence: currentHotspot.sentence,
            sentenceCn: currentHotspot.sentenceCn
        });
        updateFavBtn();
        showToast(fav ? '⭐ 已加入收藏' : '已取消收藏');
    });

    window.addEventListener('resize', () => {
        if (currentScene) placeHotspots(currentScene);
    });
});

function renderScene(scene) {
    document.getElementById('pageTitle').textContent = `${scene.name} - 每日英语词汇`;
    document.getElementById('sceneTitle').textContent = `${scene.icon} 今日场景：${scene.name}`;

    const img = document.getElementById('sceneImage');
    // 图片格式不再写死：依次尝试 jpg / jpeg / png / webp，命中哪个用哪个。
    // 这样直接把 jpg/png 放进 images 就能显示，和 Android 端一样不挑格式。
    const exts = ['jpg', 'jpeg', 'png', 'webp'];
    let i = 0;
    const tryNext = () => {
        if (i >= exts.length) return; // 全部失败，保持空图
        img.src = `../images/${scene.imageName}.${exts[i++]}`;
    };
    img.onerror = tryNext;
    img.onload = () => placeHotspots(scene);
    tryNext();
}

// 归一化坐标 (0-1) → 图片实际显示尺寸；圆点保持原版固定大小（CSS 控制）
function placeHotspots(scene) {
    const wrapper = document.getElementById('sceneWrapper');
    const img = document.getElementById('sceneImage');
    wrapper.querySelectorAll('.hotspot').forEach(el => el.remove());

    const displayW = img.clientWidth;
    const displayH = img.clientHeight;

    scene.hotspots.forEach(h => {
        const dot = document.createElement('div');
        dot.className = 'hotspot';
        // 中心点定位，圆点尺寸由 CSS 固定（桌面 30px / 手机 20px）
        dot.style.left = (h.x * displayW - 15) + 'px';
        dot.style.top = (h.y * displayH - 15) + 'px';
        dot.title = h.word;
        dot.addEventListener('click', (e) => {
            e.stopPropagation();
            openPopup(h);
        });
        wrapper.appendChild(dot);
    });
}

function openPopup(h) {
    currentHotspot = h;
    document.getElementById('popupWord').textContent = h.word;
    document.getElementById('popupPhonetic').textContent = h.phonetic || '';
    document.getElementById('popupChinese').textContent = h.chinese || '';
    document.getElementById('popupPart').textContent = h.part || '';
    document.getElementById('popupSentence').textContent = h.sentence || '';
    document.getElementById('popupSentenceCn').textContent = h.sentenceCn || '';
    updateFavBtn();
    document.getElementById('popup').classList.remove('hidden');

    // 打开弹窗自动朗读单词
    Speech.speak(h.word);
}

function updateFavBtn() {
    const btn = document.getElementById('favToggle');
    const isFav = Favorites.isFav(currentScene.id, currentHotspot.word);
    btn.textContent = isFav ? '★' : '☆';
    btn.classList.toggle('is-fav', isFav);
}

function closePopup() {
    document.getElementById('popup').classList.add('hidden');
    speechSynthesis.cancel();
    currentHotspot = null;
}

let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1500);
}

// ===== 单词列表弹窗：点单词/喇叭只朗读（贴合 Android） =====
function openWordList() {
    if (!currentScene) return;
    document.getElementById('wordListTitle').textContent = `${currentScene.name} · 全部单词（${currentScene.hotspots.length}）`;

    const list = document.getElementById('wordListItems');
    list.innerHTML = currentScene.hotspots.map((h, i) => `
        <div class="wordlist-row" data-i="${i}">
            <span class="wl-word">${h.word}</span>
            <span class="wl-phonetic">${h.phonetic || ''}</span>
            <span class="wl-chinese">${h.chinese || ''}</span>
            <button class="wl-speak" aria-label="朗读">🔊</button>
        </div>
    `).join('');

    // 点整行或喇叭都只朗读该单词
    list.querySelectorAll('.wordlist-row').forEach(row => {
        const h = currentScene.hotspots[parseInt(row.dataset.i, 10)];
        row.addEventListener('click', () => Speech.speak(h.word));
    });
    list.querySelectorAll('.wl-speak').forEach((btn, i) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            Speech.speak(currentScene.hotspots[i].word);
        });
    });

    document.getElementById('wordListPopup').classList.remove('hidden');
}

function closeWordList() {
    document.getElementById('wordListPopup').classList.add('hidden');
    speechSynthesis.cancel();
}
