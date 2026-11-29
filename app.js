const chatBox = document.getElementById('chat-box');

function setMood(mood) {
    document.querySelector('#current-mood span').textContent = mood;
    addMessage(`قام صديقك بتحديث حالته المزاجية إلى: ${mood}`, 'system');
}

function sendMessage() {
    const input = document.getElementById('msg-input');
    if (input.value.trim() !== "") {
        addMessage(input.value, 'user');
        input.value = "";
    }
}

function addMessage(text, type) {
    const msg = document.createElement('div');
    msg.className = `message ${type}`;
    msg.textContent = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ألعاب داخل المحادثة
const questions = [
    "لو كان بإمكانك السفر لأي مكان الآن، أين تذهب؟ ✈️",
    "ما هو أكثر شيء جعلك تبتسم اليوم؟ 😊",
    "أغنية تعبر عن مزاجك الحالي؟ 🎵"
];

const challenges = [
    "تحدي: أرسل آخر صورة التقطتها بهاتفك! 📸",
    "تحدي: اكتب رسالة شكر لصديق في المحادثة خلال 15 ثانية! ⏱️"
];

function startQuiz() {
    const q = questions[Math.floor(Math.random() * questions.length)];
    addMessage(`🎲 سؤال النقاش: ${q}`, 'system');
}

function startChallenge() {
    const c = challenges[Math.floor(Math.random() * challenges.length)];
    addMessage(`⚡ ${c}`, 'system');
}
