let encryptedData = null;
let key = CryptoJS.lib.WordArray.random(16).toString();
let currentTask = 0;
const challenges = [
    // Paheliyan (5)
    { type: "puzzle", text: "What has keys but can't open locks?" },
    { type: "puzzle", text: "I speak without a mouth and hear without ears. What am I?" },
    { type: "puzzle", text: "What has a neck but no head?" },
    { type: "puzzle", text: "What runs all around a backyard, yet never moves?" },
    { type: "puzzle", text: "What can travel around the world while staying in a corner?" },
    // IQ Questions (5)
    { type: "iq", text: "If you have 3 apples and give 1 to a friend, how many do you have left?", correct: "2" },
    { type: "iq", text: "What is 5 + 7?", correct: "12" },
    { type: "iq", text: "If today is Wednesday, what day will it be in 2 days?", correct: "Friday" },
    { type: "iq", text: "How many months have 28 days?", correct: "12" },
    { type: "iq", text: "If a train travels 60 km in 1 hour, what is its speed in km/h?", correct: "60" },
    // Games (5-10)
    { type: "game", text: "Click the correct button: Is 5 > 3? (yes/no)", options: ["yes", "no"], correct: "yes" },
    { type: "game", text: "Click the correct button: Is 2 + 2 = 4? (yes/no)", options: ["yes", "no"], correct: "yes" },
    { type: "game", text: "Click the correct button: Is the sky blue? (yes/no)", options: ["yes", "no"], correct: "yes" },
    { type: "game", text: "Click the correct button: Is 10 < 5? (yes/no)", options: ["yes", "no"], correct: "no" },
    { type: "game", text: "Click the correct button: Is water wet? (yes/no)", options: ["yes", "no"], correct: "yes" },
    { type: "game", text: "Click the correct button: Is 1 + 1 = 3? (yes/no)", options: ["yes", "no"], correct: "no" },
    { type: "game", text: "Click the correct button: Does a cat meow? (yes/no)", options: ["yes", "no"], correct: "yes" },
    { type: "game", text: "Click the correct button: Is the sun hot? (yes/no)", options: ["yes", "no"], correct: "yes" }
];

function encryptFile() {
    const fileInput = document.getElementById('fileInput');
    const file = fileInput.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const fileData = e.target.result;
            encryptedData = CryptoJS.AES.encrypt(fileData, key).toString();
            const blob = new Blob([encryptedData], { type: 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const link = document.getElementById('downloadLink');
            link.href = url;
            link.download = 'encrypted.bin';
            alert('File encrypted! Save the key: ' + key + ' and complete the challenges.');
        };
        reader.readAsDataURL(file);
    }
}

function startDecryptProcess() {
    if (encryptedData) {
        currentTask = 0;
        document.getElementById('taskArea').classList.remove('hidden');
        showNextChallenge();
    } else {
        alert('Please encrypt a file first!');
    }
}

function showNextChallenge() {
    const challengeArea = document.getElementById('challengeArea');
    const challenge = challenges[currentTask];
    challengeArea.innerHTML = `<p>${challenge.text}</p>`;
    
    if (challenge.type === "game" && challenge.options) {
        challengeArea.innerHTML += challenge.options.map(option => 
            `<button onclick="checkGame('${option}')" class="game-btn">${option}</button>`
        ).join('');
        document.getElementById('taskInput').classList.add('hidden');
    } else {
        document.getElementById('taskInput').classList.remove('hidden');
    }
    document.getElementById('feedback').textContent = '';
}

function checkTask() {
    const userAnswer = document.getElementById('taskInput').value.toLowerCase();
    const challenge = challenges[currentTask];
    const answers = {
        0: "piano", 1: "echo", 2: "bottle", 3: "fence", 4: "stamp"
    };
    if (challenge.type === "puzzle" && userAnswer === answers[currentTask]) {
        currentTask++;
        if (currentTask < challenges.length) {
            showNextChallenge();
        } else {
            verifyKey();
        }
    } else if (challenge.type === "iq" && userAnswer === challenge.correct) {
        currentTask++;
        if (currentTask < challenges.length) {
            showNextChallenge();
        } else {
            verifyKey();
        }
    } else {
        document.getElementById('feedback').textContent = 'Wrong answer! Try again.';
    }
}

function checkGame(answer) {
    const challenge = challenges[currentTask];
    if (answer === challenge.correct) {
        currentTask++;
        if (currentTask < challenges.length) {
            showNextChallenge();
        } else {
            verifyKey();
        }
    } else {
        document.getElementById('feedback').textContent = 'Wrong choice! Try again.';
    }
}

function verifyKey() {
    const userKey = prompt('Enter the key to decrypt:');
    if (userKey === key) {
        const decrypted = CryptoJS.AES.decrypt(encryptedData, key).toString(CryptoJS.enc.Base64);
        const byteCharacters = atob(decrypted.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'image/jpeg' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'decrypted.jpg';
        link.click();
        URL.revokeObjectURL(url);
        alert('File decrypted!');
        document.getElementById('taskArea').classList.add('hidden');
    } else {
        alert('Wrong key!');
        currentTask = challenges.length - 1;
        showNextChallenge();
    }
}