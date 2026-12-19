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

const favEntryBtn = document.getElementById('favEntryBtn');
if (favEntryBtn) {
    favEntryBtn.addEventListener('click', () => {
        window.location.href = 'pages/favorites.html';
    });
}
