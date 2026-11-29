// 1. إعدادات الاتصال بـ Firebase
const firebaseConfig = {
    databaseURL: "ضع_رابط_FIREBASE_هنا"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let currentUser = "";
let currentAvatar = "🌸";
let videoStream = null;
let currentFilter = "none";

function selectAvatar(emoji) {
    currentAvatar = emoji;
    document.querySelectorAll('.avatar-selector button').forEach(btn => {
        btn.classList.toggle('selected', btn.textContent === emoji);
    });
}

function enterChat() {
    const nameInput = document.getElementById('username-input').value.trim();
    if (!nameInput) return alert("يرجى كتابة اسمكِ أولاً!");
    currentUser = nameInput;
    document.getElementById('login-screen').style.display = 'none';
    pushSystemMessage(`انضمت ${currentAvatar} ${currentUser} إلى المحادثة! 💕`);
}

// 2. نظام الكاميرا والفلاتر والستوريات
async function openCamera() {
    document.getElementById('camera-modal').style.display = 'flex';
    const video = document.getElementById('camera-stream');
    try {
        videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        video.srcObject = videoStream;
    } catch (err) {
        alert("يرجى السماح للتطبيق باستخدام الكاميرا لالتقاط ستوري.");
        closeCamera();
    }
}

function closeCamera() {
    document.getElementById('camera-modal').style.display = 'none';
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
    }
}

function applyFilter(filterValue) {
    currentFilter = filterValue;
    document.getElementById('camera-stream').style.filter = filterValue;
}

function captureAndPostStory() {
    const video = document.getElementById('camera-stream');
    const canvas = document.getElementById('photo-canvas');
    canvas.width = 360;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    
    // تطبيق الفلتر المختار على الصورة الملتقطة
    ctx.filter = currentFilter;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // ضغط الصورة لتناسب قاعدة البيانات السريعة
    const imageData = canvas.toDataURL('image/jpeg', 0.6);
    
    db.ref("stories").push({
        owner: `${currentAvatar} ${currentUser}`,
        image: imageData,
        timestamp: Date.now()
    });
    
    pushSystemMessage(`📸 نشرت ${currentAvatar} ${currentUser} ستوري جديد!`);
    closeCamera();
}

// عرض الستوريات القادمة من Firebase
const storiesBar = document.getElementById('stories-bar');
db.ref("stories").limitToLast(15).on("child_added", (snapshot) => {
    const story = snapshot.val();
    const item = document.createElement('div');
    item.className = 'story-item';
    item.innerHTML = `
        <div class="story-ring"><img src="${story.image}" alt="story"></div>
        <span>${story.owner}</span>
    `;
    item.onclick = () => viewStory(story);
    storiesBar.appendChild(item);
});

function viewStory(story) {
    document.getElementById('story-owner').textContent = story.owner;
    document.getElementById('story-image').src = story.image;
    document.getElementById('story-viewer').style.display = 'flex';
}

function closeStoryViewer() {
    document.getElementById('story-viewer').style.display = 'none';
}

// 3. الحالة المزاجية والمحادثة والألعاب
function setMood(mood) {
    pushSystemMessage(`${currentAvatar} ${currentUser} حدّثت حالتها المزاجية إلى: ${mood}`);
}

function sendMessage() {
    const input = document.getElementById('msg-input');
    const text = input.value.trim();
    if (text !== "") {
        db.ref("messages").push({
            sender: `${currentAvatar} ${currentUser}`,
            text: text,
            type: "chat"
        });
        input.value = "";
    }
}

function pushSystemMessage(text) {
    db.ref("messages").push({ text: text, type: "system" });
}

const chatBox = document.getElementById('chat-box');
db.ref("messages").limitToLast(50).on("child_added", (snapshot) => {
    const data = snapshot.val();
    const msg = document.createElement('div');
    if (data.type === "system") {
        msg.className = "message system";
        msg.textContent = data.text;
    } else {
        const isMe = data.sender === `${currentAvatar} ${currentUser}`;
        msg.className = `message ${isMe ? 'user' : 'other'}`;
        msg.innerHTML = `<span class="sender-name">${data.sender}</span>${data.text}`;
    }
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
});

const gamesData = {
    truth: ["💖 صراحة: ما هو أكثر موقف محرج حدث لكِ؟", "💖 صراحة: من هو الشخص الذي تفتقدينه الآن؟"],
    dare: ["⚡ جرأة: اكتبي جملة بأحرف معكوسة!", "⚡ جرأة: شاركي آخر إيموجي استخدمتِه!"],
    wouldYouRather: ["🤔 لو خيروك: السفر حول العالم أم قصر أحلامكِ؟", "🤔 لو خيروك: قراءة الأفكار أم السفر عبر الزمن؟"],
    quiz: ["🧠 مسابقة: ما هو الكوكب الأحمر؟", "🧠 مسابقة: كم عدد قلوب الأخطبوط؟"]
};

function playGame(category) {
    const list = gamesData[category];
    const randomItem = list[Math.floor(Math.random() * list.length)];
    pushSystemMessage(`🎲 ${currentUser} بدأت لعبة:\n${randomItem}`);
}
