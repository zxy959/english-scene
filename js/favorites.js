// ========== 收藏夹：按主题分组展示 ==========
// 收藏项 -> 类型（兼容旧数据：优先用存入的 type，否则按 sceneId 反查）
function favType(f) {
    if (f.type === 'scene' || f.type === 'category') return f.type;
    const s = SCENES.find(x => x.id === f.sceneId);
    return s && s.type === 'category' ? 'category' : 'scene';
}

let currentType = 'scene';

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('backBtn').addEventListener('click', () => {
        window.location.href = 'select.html';
    });
    // 分类切换（与主题页一致）
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentType = tab.dataset.type;
            renderFavorites();
        });
    });
    // 先加载场景数据（用于兼容旧收藏反查 type），再渲染
    loadScenes('../data/scenes.json')
        .then(() => renderFavorites())
        .catch(() => renderFavorites());
});

function renderFavorites() {
    const list = Favorites.all();
    const container = document.getElementById('favList');
    const summary = document.getElementById('favSummary');

    if (list.length === 0) {
        summary.textContent = '还没有收藏任何单词';
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <p>去主题里点开单词，点 ☆ 收藏就会出现在这里</p>
                <button class="empty-go" id="emptyGo">去学习 →</button>
            </div>`;
        document.getElementById('emptyGo').addEventListener('click', () => {
            window.location.href = 'select.html';
        });
        return;
    }

    // 只显示当前分类（场景 / 类别）
    const typeList = list.filter(f => favType(f) === currentType);
    if (typeList.length === 0) {
        summary.textContent = `该分类还没有收藏单词`;
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <p>这个分类里还没有收藏的单词</p>
            </div>`;
        return;
    }

    // 按主题分组
    const groups = {};
    typeList.forEach(f => {
        const key = f.sceneId || '未知';
        if (!groups[key]) {
            groups[key] = { name: f.sceneName || key, icon: f.icon || '📁', items: [] };
        }
        groups[key].items.push(f);
    });
    const keys = Object.keys(groups);
    summary.textContent = `共 ${typeList.length} 个单词，来自 ${keys.length} 个主题`;

    container.innerHTML = keys.map(key => {
        const g = groups[key];
        return `
        <div class="fav-group">
            <div class="group-header" data-scene="${key}">
                <span class="group-icon">${g.icon}</span>
                <span class="group-name">${g.name}</span>
                <span class="group-count">${g.items.length} 个</span>
                <span class="group-arrow">▼</span>
            </div>
            <div class="word-list">
                ${g.items.map(f => `
                    <div class="word-item">
                        <button class="item-speak" data-word="${escapeAttr(f.word)}" aria-label="朗读">🔊</button>
                        <div class="item-main">
                            <div class="item-word">${f.word} <span class="item-phonetic">${f.phonetic || ''}</span></div>
                            <div class="item-chinese">${f.chinese || ''}</div>
                            <div class="item-sentence">${f.sentence || ''}</div>
                        </div>
                        <button class="item-remove" data-scene="${key}" data-word="${escapeAttr(f.word)}" aria-label="取消收藏">✕</button>
                    </div>`).join('')}
            </div>
        </div>`;
    }).join('');

    // 朗读
    container.querySelectorAll('.item-speak').forEach(btn => {
        btn.addEventListener('click', () => Speech.speak(btn.dataset.word));
    });
    // 取消收藏
    container.querySelectorAll('.item-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            Favorites.remove(btn.dataset.scene, btn.dataset.word);
            showToast('已取消收藏');
            renderFavorites();
        });
    });
    // 点击场景标题展开/收起单词（默认收起）
    container.querySelectorAll('.fav-group').forEach(group => {
        const header = group.querySelector('.group-header');
        const list = group.querySelector('.word-list');
        const arrow = group.querySelector('.group-arrow');
        list.classList.add('collapsed');
        header.addEventListener('click', () => {
            const collapsed = list.classList.toggle('collapsed');
            arrow.textContent = collapsed ? '▼' : '▲';
        });
    });
}

function escapeAttr(s) {
    return String(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1500);
}
