const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');

// --- Theme Management ---
const currentTheme = localStorage.getItem('theme') || 'light';
if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    
    let theme = 'light';
    if (document.body.classList.contains('dark-mode')) {
        theme = 'dark';
        themeToggle.textContent = '☀️';
    } else {
        themeToggle.textContent = '🌙';
    }
    localStorage.setItem('theme', theme);
});
// ------------------------

// State to keep track of the conversation history for the model context
let conversation = [];

/**
 * Appends a message to the chat UI and handles scrolling.
 * @param {'user' | 'model'} role - The sender's role.
 * @param {string} text - The message content.
 * @returns {HTMLElement} - The created message div.
 */
function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', role);
    
    // Simple text labels for better clarity in a basic UI
    const label = role === 'user' ? 'You: ' : 'Gemini: ';
    messageDiv.textContent = label + text;
    
    chatBox.appendChild(messageDiv);
    
    // Auto-scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return messageDiv;
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const messageText = userInput.value.trim();
    if (!messageText) return;

    // 1. Update UI and local history with the user's message
    appendMessage('user', messageText);
    conversation.push({ role: 'user', text: messageText });
    
    // Clear input field and disable UI while thinking
    userInput.value = '';
    const submitBtn = chatForm.querySelector('button');
    submitBtn.disabled = true;

    // 2. Show temporary "Thinking..." message
    const thinkingMessageDiv = appendMessage('model', 'Thinking...');

    try {
        // 3. POST request to backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ conversation }),
        });

        if (!response.ok) {
            throw new Error('Failed to get response from server.');
        }

        const data = await response.json();

        // 4. Success: Replace "Thinking..." with actual AI response
        const aiReply = data.result;
        
        if (!aiReply) {
            throw new Error('Sorry, no response received.');
        }

        thinkingMessageDiv.textContent = `Gemini: ${aiReply}`;
        
        // Add the model's reply to history so context persists in the next turn
        conversation.push({ role: 'model', text: aiReply });

    } catch (error) {
        // 5. Error handling
        console.error('Chat Error:', error);
        thinkingMessageDiv.textContent = `Gemini: ${error.message}`;
        thinkingMessageDiv.classList.add('error');
    } finally {
        // Re-enable UI
        submitBtn.disabled = false;
        userInput.focus();
    }
});