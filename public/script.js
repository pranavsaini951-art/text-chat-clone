const socket = io();

let myName = prompt("Enter your name") || `User${Math.floor(Math.random()*1000)}`;
socket.emit('new_user', myName);

const chatDiv = document.getElementById('chat');
const messageInput = document.getElementById('message');
const sendBtn = document.getElementById('send');
const nextBtn = document.getElementById('next');
const statusDiv = document.getElementById('status');

let stranger = null;

socket.on('status', (msg) => {
    statusDiv.textContent = msg;
    messageInput.disabled = !msg.includes('Connected');
    sendBtn.disabled = !msg.includes('Connected');
});

socket.on('matched', (strangerName, strangerId) => {
    stranger = strangerName;
    statusDiv.textContent = `Connected to ${stranger}`;
    chatDiv.innerHTML = '';
    messageInput.disabled = false;
    sendBtn.disabled = false;
});

socket.on('receive_message', ({ fromName, message }) => {
    chatDiv.innerHTML += `<p><strong>${fromName}:</strong> ${message}</p>`;
    chatDiv.scrollTop = chatDiv.scrollHeight;
});

sendBtn.onclick = () => {
    const msg = messageInput.value.trim();
    if(msg) {
        chatDiv.innerHTML += `<p><strong>You:</strong> ${msg}</p>`;
        socket.emit('message', { message: msg });
        messageInput.value = '';
        chatDiv.scrollTop = chatDiv.scrollHeight;
    }
};

messageInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') sendBtn.click();
});

nextBtn.onclick = () => {
    socket.emit('next_stranger');
    messageInput.disabled = true;
    sendBtn.disabled = true;
    statusDiv.textContent = 'Looking for a new stranger...';
};
