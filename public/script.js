const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

/**
 * A simple markdown to HTML converter to improve readability.
 * - Converts **bold** text to <strong>.
 * - Converts newlines to <br>.
 * - Escapes HTML to prevent XSS attacks.
 * @param {string} text The raw text from the bot.
 * @returns {string} The formatted HTML string.
 */
function formatBotMessage(text) {
  // Escape basic HTML characters to prevent XSS from the bot's response content
  const escapedText = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Convert markdown-like syntax to HTML tags
  return escapedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
    .replace(/\n/g, '<br />'); // Newlines
}
/**
 * Appends a new message to the chat box and scrolls to the bottom.
 * @param {string} sender - The sender of the message, either 'user' or 'bot'.
 * @param {string} text - The text content of the message.
 * @returns {HTMLElement} The newly created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add the user's message to the chat box.
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Show a temporary "Thinking..." bot message.
  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    // 3. Send the user's message as a POST request to /api/chat.
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // 4. When the response arrives, replace the "Thinking..." message.
    if (data && data.result) {
      thinkingMessage.innerHTML = formatBotMessage(data.result);
    } else {
      // Handle cases where the response is ok but there's no result.
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error fetching chat response:', error);
    // 5. If an error occurs, show an error message.
    thinkingMessage.textContent = 'Failed to get response from server.';
  }
});
