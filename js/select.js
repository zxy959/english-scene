// ========== 选择页：按场景/类别分类展示 ==========
let currentType = 'scene';

document.addEventListener('DOMContentLoaded', () => {
    loadScenes('../data/scenes.json').then(() => {
        renderGrid(currentType);
        updateFavCount();
    }).catch(err => {
        console.error('加载失败:', err);
        document.getElementById('sceneGrid').innerHTML = '<p style="color:#fff">数据加载失败</p>';
    });

    // 分类切换
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentType = tab.dataset.type;
            renderGrid(currentType);
        });
    });

    document.getElementById('favBtn').addEventListener('click', () => {
        window.location.href = 'favorites.html';
    });
    document.getElementById('backBtn').addEventListener('click', () => {
        window.location.href = '../index.html';
    });
});

function updateFavCount() {
    const el = document.getElementById('favCount');
    if (el) {
        const n = Favorites.count();
        el.textContent = n > 0 ? `(${n})` : '';
    }
}

function renderGrid(type) {
    const grid = document.getElementById('sceneGrid');
    const list = SCENES.filter(s => s.type === type);
    grid.innerHTML = list.map(s => {
        const favN = Favorites.all().filter(f => f.sceneId === s.id).length;
        return `
        <div class="scene-card" data-id="${s.id}">
            <div class="scene-icon">${s.icon}</div>
            <h2>${s.name}</h2>
            <div class="scene-progress">${s.hotspots.length} 个单词</div>
            ${favN > 0 ? `<div class="scene-fav-badge">⭐ ${favN}</div>` : ''}
        </div>`;
    }).join('');

    grid.querySelectorAll('.scene-card').forEach(card => {
        card.addEventListener('click', () => {
            window.location.href = `scene.html?id=${card.dataset.id}`;
        });
    });
}
