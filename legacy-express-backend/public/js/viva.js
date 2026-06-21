let chatHistory = [];
let currentTopic = '';

function appendMessage(role, text) {
  const container = document.getElementById('chat-messages');
  if (!container) return;

  const bubble = document.createElement('div');
  bubble.className = `message-bubble ${role === 'user' ? 'student' : 'examiner'}`;
  
  const meta = document.createElement('div');
  meta.className = 'message-meta';
  meta.textContent = role === 'user' ? 'Student' : 'Examiner AI';
  
  const content = document.createElement('div');
  content.textContent = text;
  
  bubble.appendChild(meta);
  bubble.appendChild(content);
  container.appendChild(bubble);
  
  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

function showTyping(show) {
  const indicator = document.getElementById('chatbot-typing');
  if (indicator) {
    indicator.style.display = show ? 'block' : 'none';
  }
  const container = document.getElementById('chat-messages');
  if (container && show) {
    container.scrollTop = container.scrollHeight;
  }
}

async function sendChatToAPI(message) {
  showTyping(true);
  try {
    const res = await fetch('/viva-chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      // Pass history except the last message, which goes as 'message' parameter
      body: JSON.stringify({
        topic: currentTopic,
        history: chatHistory,
        message: message
      })
    });

    const data = await res.json();
    showTyping(false);

    if (!res.ok) {
      throw new Error(data.error || 'Failed to get examiner response');
    }

    // Append student message to history
    chatHistory.push({ role: 'user', text: message });
    // Append AI response to history
    chatHistory.push({ role: 'model', text: data.response });

    appendMessage('model', data.response);
  } catch (err) {
    showTyping(false);
    console.error('Chatbot error:', err);
    appendMessage('model', `[System Error] Unable to connect to examiner AI. Details: ${err.message || err}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth('/');

  const setupPanel = document.getElementById('viva-setup');
  const setupForm = document.getElementById('viva-setup-form');
  const chatSection = document.getElementById('viva-chat-section');
  const topicDisplay = document.getElementById('chat-topic-display');
  const chatMessages = document.getElementById('chat-messages');
  const chatInputForm = document.getElementById('chat-input-form');
  const chatInputMsg = document.getElementById('chat-input-message');
  const endVivaBtn = document.getElementById('end-viva-btn');

  if (setupForm) {
    setupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const topicInput = document.getElementById('viva-topic');
      const topic = topicInput.value.trim();

      if (!topic) return;

      currentTopic = topic;
      chatHistory = [];
      if (chatMessages) chatMessages.innerHTML = '';
      if (topicDisplay) topicDisplay.textContent = topic;

      // Toggle sections
      if (setupPanel) setupPanel.style.display = 'none';
      if (chatSection) chatSection.style.display = 'block';

      // Start the conversation
      const welcomePrompt = `Hello Examiner, I am ready to start my viva exam on the topic: "${topic}". Please introduce yourself and ask me the first question.`;
      appendMessage('user', `Hello! Ready to start my viva on "${topic}".`);
      await sendChatToAPI(welcomePrompt);
    });
  }

  if (chatInputForm) {
    chatInputForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = chatInputMsg.value.trim();
      if (!message) return;

      // Append student message bubble immediately
      appendMessage('user', message);
      chatInputMsg.value = '';

      // Send to API
      await sendChatToAPI(message);
    });
  }

  if (endVivaBtn) {
    endVivaBtn.addEventListener('click', () => {
      currentTopic = '';
      chatHistory = [];
      if (chatMessages) chatMessages.innerHTML = '';
      if (chatSection) chatSection.style.display = 'none';
      if (setupPanel) setupPanel.style.display = 'block';
      const topicInput = document.getElementById('viva-topic');
      if (topicInput) {
        topicInput.value = '';
        topicInput.focus();
      }
    });
  }
});
