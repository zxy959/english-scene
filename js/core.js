// ========== 全局工具：数据加载 / 发音 / 收藏 ==========

// 所有场景数据（页面加载后填充）
let SCENES = [];

// 加载 scenes.json（相对路径由调用页决定）
function loadScenes(path) {
    return fetch(path)
        .then(r => r.json())
        .then(data => { SCENES = data; return data; });
}

// 按 id 找场景
function findScene(id) {
    return SCENES.find(s => s.id === id);
}

// ========== 发音（浏览器语音合成）==========
const Speech = {
    voice: null,
    ready: false,
    pending: null,

    init() {
        if (!('speechSynthesis' in window)) return;
        const pick = () => {
            const voices = speechSynthesis.getVoices();
            // 优先挑英语女声，其次任意英语声
            const en = voices.filter(v => /^en/i.test(v.lang));
            this.voice = en.find(v => /female|samantha|zira|karen|google us/i.test(v.name)) || en[0] || null;
            if (en.length) this.ready = true;
        };
        pick();
        speechSynthesis.onvoiceschanged = pick;
    },

    speak(text) {
        if (!text) return;
        if (!('speechSynthesis' in window)) {
            alert('当前浏览器不支持语音朗读，请用 Chrome 或 Edge 打开');
            return;
        }
        const doSpeak = () => {
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'en-US';
            u.rate = 0.85;
            u.pitch = 1;
            if (this.voice) u.voice = this.voice;
            speechSynthesis.cancel();
            speechSynthesis.speak(u);
        };
        if (this.ready) doSpeak();
        else {
            this.pending = doSpeak;
            // 兜底：1 秒后无论如何都朗读
            setTimeout(() => {
                if (this.pending) { this.pending = null; doSpeak(); }
            }, 1000);
        }
    }
};
Speech.init();

// ========== 收藏（localStorage）==========
const FAV_KEY = 'sceneword_favorites';

const Favorites = {
    all() {
        try {
            return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
        } catch (e) {
            return [];
        }
    },

    save(list) {
        localStorage.setItem(FAV_KEY, JSON.stringify(list));
    },

    // 收藏项结构：{ sceneId, sceneName, icon, word, phonetic, chinese, sentence, sentenceCn, ts }
    isFav(sceneId, word) {
        return this.all().some(f => f.sceneId === sceneId && f.word === word);
    },

    add(item) {
        const list = this.all();
        if (list.some(f => f.sceneId === item.sceneId && f.word === item.word)) return false;
        list.unshift({ ...item, ts: Date.now() });
        this.save(list);
        return true;
    },

    remove(sceneId, word) {
        const list = this.all().filter(f => !(f.sceneId === sceneId && f.word === word));
        this.save(list);
    },

    toggle(item) {
        if (this.isFav(item.sceneId, item.word)) {
            this.remove(item.sceneId, item.word);
            return false;
        }
        this.add(item);
        return true;
    },

    count() {
        return this.all().length;
    }
};
