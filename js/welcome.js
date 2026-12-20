// 名言库
const quotes = [
    "A journey of a thousand miles begins with a single step.",
    "Practice makes perfect.",
    "Every day is a new opportunity to learn.",
    "The more you learn, the more you grow.",
    "Don't wait for opportunity. Create it.",
    "Small steps every day lead to big results.",
    "Learning is a treasure that will follow its owner everywhere.",
    "Today is a great day to learn something new.",
    "Knowledge is power.",
    "Start where you are. Use what you have. Do what you can."
];

const quoteText = document.getElementById('quoteText');
if (quoteText) {
    quoteText.textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

const startBtn = document.getElementById('startBtn');
if (startBtn) {
    startBtn.addEventListener('click', () => {
        window.location.href = 'pages/select.html';
    });
}

// 随机按钮：随机取一个场景，直接跳到该场景学习页
const randomBtn = document.getElementById('randomBtn');
if (randomBtn) {
    randomBtn.addEventListener('click', () => {
        randomBtn.disabled = true;
        fetch('data/scenes.json')
            .then(r => r.json())
            .then(scenes => {
                if (scenes && scenes.length) {
                    const pick = scenes[Math.floor(Math.random() * scenes.length)];
                    // 带 from=random 标记，场景页据此让"返回"回到首页
                    window.location.href = 'pages/scene.html?id=' + encodeURIComponent(pick.id) + '&from=random';
                } else {
                    randomBtn.disabled = false;
                }
            })
            .catch(() => { randomBtn.disabled = false; });
    });
}
