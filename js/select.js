// ========== 选择页：按场景/类别分类展示 ==========
// 筛选状态记忆：用 localStorage 记住上次停留的 tab（场景 / 类别），
// 从卡片返回、页面重建后仍停留在原来的 tab，不会又变回默认的"场景"。
const SELECT_TYPE_KEY = 'sceneword_select_type';

// 在设置监听、渲染之前，先恢复上次的状态
let currentType = localStorage.getItem(SELECT_TYPE_KEY) || 'scene';
if (currentType !== 'scene' && currentType !== 'category') currentType = 'scene';

document.addEventListener('DOMContentLoaded', () => {
    // 先把恢复的 tab 显示为选中状态
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.type === currentType);
    });

    loadScenes('../data/scenes.json').then(() => {
        renderGrid(currentType);
        updateFavCount();
    }).catch(err => {
        console.error('加载失败:', err);
        document.getElementById('sceneGrid').innerHTML = '<p style="color:#fff">数据加载失败</p>';
    });

    // 分类切换：切换时记住状态
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentType = tab.dataset.type;
            localStorage.setItem(SELECT_TYPE_KEY, currentType);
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
