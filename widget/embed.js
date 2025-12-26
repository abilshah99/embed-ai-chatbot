/**
 * Embed AI Chatbot Widget
 * A lightweight, embeddable AI chatbot powered by n8n
 * 
 * Usage:
 * <script src="embed.js" 
 *   data-webhook-url="YOUR_N8N_WEBHOOK_URL"
 *   data-primary-color="#6366f1"
 *   data-position="right"
 *   data-welcome-message="Hi! How can I help you today?"
 *   data-bot-name="AI Assistant"
 *   data-inherit-styles="true"
 *   data-font-family="inherit"
 *   data-border-radius="16"
 *   data-secondary-color="#f1f3f5">
 * </script>
 */

(function () {
    'use strict';

    // Get configuration from script tag
    const scriptTag = document.currentScript;

    // Function to detect website styles
    function detectWebsiteStyles() {
        const body = document.body;
        const computedStyle = window.getComputedStyle(body);

        // Try to detect primary color from common elements
        let detectedPrimaryColor = null;
        const colorSources = ['a', 'button', '.btn', '.primary', '[class*="primary"]'];
        for (const selector of colorSources) {
            const el = document.querySelector(selector);
            if (el) {
                const style = window.getComputedStyle(el);
                const bg = style.backgroundColor;
                const color = style.color;
                // Use background color if it's not white/transparent, otherwise use text color
                if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && bg !== 'rgb(255, 255, 255)') {
                    detectedPrimaryColor = bg;
                    break;
                }
                if (color && color !== 'rgb(0, 0, 0)' && color !== 'rgb(255, 255, 255)') {
                    detectedPrimaryColor = color;
                    break;
                }
            }
        }

        return {
            fontFamily: computedStyle.fontFamily || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            primaryColor: detectedPrimaryColor,
            borderRadius: computedStyle.getPropertyValue('--border-radius') || null,
        };
    }

    // Check if we should inherit styles
    const shouldInheritStyles = scriptTag?.getAttribute('data-inherit-styles') === 'true';
    const websiteStyles = shouldInheritStyles ? detectWebsiteStyles() : {};

    const config = {
        webhookUrl: scriptTag?.getAttribute('data-webhook-url') || '',
        // Use website's primary color if inheriting and detected, otherwise use provided or default
        primaryColor: scriptTag?.getAttribute('data-primary-color') ||
            (shouldInheritStyles && websiteStyles.primaryColor) ||
            '#6366f1',
        secondaryColor: scriptTag?.getAttribute('data-secondary-color') || '#f1f3f5',
        position: scriptTag?.getAttribute('data-position') || 'right',
        welcomeMessage: scriptTag?.getAttribute('data-welcome-message') || 'Hi! 👋 How can I help you today?',
        botName: scriptTag?.getAttribute('data-bot-name') || 'AI Assistant',
        botAvatar: scriptTag?.getAttribute('data-bot-avatar') || '',
        // Font family: 'inherit' means use website's font, otherwise use provided or default
        fontFamily: scriptTag?.getAttribute('data-font-family') === 'inherit'
            ? websiteStyles.fontFamily
            : (scriptTag?.getAttribute('data-font-family') || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif'),
        // Border radius customization
        borderRadius: scriptTag?.getAttribute('data-border-radius') || '16',
        // Inherit all available styles
        inheritStyles: shouldInheritStyles,
    };

    // Validate webhook URL
    if (!config.webhookUrl) {
        console.error('Embed AI Chatbot: data-webhook-url is required');
        return;
    }

    // Session ID for conversation continuity
    const sessionId = 'chat_' + Math.random().toString(36).substring(2, 15);

    // Chat state
    let isOpen = false;
    let messages = [];
    let isTyping = false;

    // Create styles
    const styles = `
    .eac-widget * {
      box-sizing: border-box;
      font-family: ${config.fontFamily};
    }

    .eac-bubble {
      position: fixed;
      bottom: 24px;
      ${config.position}: 24px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: ${config.primaryColor};
      cursor: pointer;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      z-index: 999998;
    }

    .eac-bubble:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 32px rgba(0, 0, 0, 0.2);
    }

    .eac-bubble svg {
      width: 28px;
      height: 28px;
      fill: white;
      transition: transform 0.3s ease;
    }

    .eac-bubble.open svg {
      transform: rotate(45deg);
    }

    .eac-window {
      position: fixed;
      bottom: 100px;
      ${config.position}: 24px;
      width: 380px;
      height: 520px;
      background: #ffffff;
      border-radius: ${config.borderRadius}px;
      box-shadow: 0 8px 48px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      opacity: 0;
      visibility: hidden;
      transform: translateY(20px) scale(0.95);
      transition: all 0.3s ease;
      z-index: 999999;
    }

    .eac-window.open {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
    }

    .eac-header {
      background: ${config.primaryColor};
      color: white;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .eac-header-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    }

    .eac-header-info h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .eac-header-info p {
      margin: 2px 0 0;
      font-size: 12px;
      opacity: 0.9;
    }

    .eac-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .eac-message {
      max-width: 85%;
      padding: 12px 16px;
      border-radius: ${config.borderRadius}px;
      font-size: 14px;
      line-height: 1.5;
      animation: eac-fadeIn 0.3s ease;
    }

    @keyframes eac-fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .eac-message.bot {
      background: ${config.secondaryColor};
      color: #1a1a1a;
      align-self: flex-start;
      border-bottom-left-radius: 4px;
    }

    .eac-message.user {
      background: ${config.primaryColor};
      color: white;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }

    .eac-typing {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 12px 16px;
      background: ${config.secondaryColor};
      border-radius: ${config.borderRadius}px;
      border-bottom-left-radius: 4px;
      align-self: flex-start;
      max-width: 60px;
    }

    .eac-typing-dot {
      width: 8px;
      height: 8px;
      background: #999;
      border-radius: 50%;
      animation: eac-typing 1.4s infinite ease-in-out;
    }

    .eac-typing-dot:nth-child(2) {
      animation-delay: 0.2s;
    }

    .eac-typing-dot:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes eac-typing {
      0%, 80%, 100% {
        transform: scale(0.8);
        opacity: 0.5;
      }
      40% {
        transform: scale(1);
        opacity: 1;
      }
    }

    .eac-input-area {
      padding: 16px;
      border-top: 1px solid #eee;
      display: flex;
      gap: 8px;
    }

    .eac-input {
      flex: 1;
      padding: 12px 16px;
      border: 1px solid #e1e5e9;
      border-radius: 24px;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s ease;
    }

    .eac-input:focus {
      border-color: ${config.primaryColor};
    }

    .eac-send-btn {
      width: 44px;
      height: 44px;
      border: none;
      background: ${config.primaryColor};
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease, background 0.2s ease;
    }

    .eac-send-btn:hover {
      transform: scale(1.05);
    }

    .eac-send-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .eac-send-btn svg {
      width: 20px;
      height: 20px;
      fill: white;
    }

    /* Mobile responsiveness */
    @media (max-width: 480px) {
      .eac-window {
        width: calc(100vw - 24px);
        height: calc(100vh - 140px);
        bottom: 90px;
        ${config.position}: 12px;
        border-radius: 12px;
      }

      .eac-bubble {
        bottom: 16px;
        ${config.position}: 16px;
      }
    }

    /* Powered by footer */
    .eac-footer {
      text-align: center;
      padding: 8px;
      font-size: 11px;
      color: #999;
      background: #fafafa;
    }

    .eac-footer a {
      color: #666;
      text-decoration: none;
    }
  `;

    // Inject styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);

    // Create widget HTML
    const widget = document.createElement('div');
    widget.className = 'eac-widget';
    widget.innerHTML = `
    <div class="eac-bubble" id="eac-bubble">
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
      </svg>
    </div>
    <div class="eac-window" id="eac-window">
      <div class="eac-header">
        <div class="eac-header-avatar">
          ${config.botAvatar ? `<img src="${config.botAvatar}" alt="${config.botName}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : '🤖'}
        </div>
        <div class="eac-header-info">
          <h3>${config.botName}</h3>
          <p>Powered by AI</p>
        </div>
      </div>
      <div class="eac-messages" id="eac-messages"></div>
      <div class="eac-input-area">
        <input type="text" class="eac-input" id="eac-input" placeholder="Type your message..." />
        <button class="eac-send-btn" id="eac-send">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
      <div class="eac-footer">
        <a href="https://github.com/YOUR_USERNAME/embed-ai-chatbot" target="_blank">Powered by Embed AI Chatbot</a>
      </div>
    </div>
  `;

    document.body.appendChild(widget);

    // Get DOM elements
    const bubble = document.getElementById('eac-bubble');
    const window_ = document.getElementById('eac-window');
    const messagesContainer = document.getElementById('eac-messages');
    const input = document.getElementById('eac-input');
    const sendBtn = document.getElementById('eac-send');

    // Add welcome message
    function addBotMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'eac-message bot';
        msgDiv.textContent = text;
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        messages.push({ role: 'assistant', content: text });
    }

    // Add user message
    function addUserMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'eac-message user';
        msgDiv.textContent = text;
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        messages.push({ role: 'user', content: text });
    }

    // Show typing indicator
    function showTyping() {
        isTyping = true;
        const typingDiv = document.createElement('div');
        typingDiv.className = 'eac-typing';
        typingDiv.id = 'eac-typing';
        typingDiv.innerHTML = `
      <div class="eac-typing-dot"></div>
      <div class="eac-typing-dot"></div>
      <div class="eac-typing-dot"></div>
    `;
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Hide typing indicator
    function hideTyping() {
        isTyping = false;
        const typingDiv = document.getElementById('eac-typing');
        if (typingDiv) {
            typingDiv.remove();
        }
    }

    // Send message to n8n webhook
    async function sendMessage(text) {
        if (!text.trim() || isTyping) return;

        addUserMessage(text);
        input.value = '';
        showTyping();
        sendBtn.disabled = true;

        try {
            const response = await fetch(config.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    sessionId: sessionId,
                    history: messages.slice(-10), // Send last 10 messages for context
                }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            hideTyping();

            // Handle response - adjust based on your n8n workflow output
            const botResponse = data.response || data.output || data.message || 'Sorry, I could not process your request.';
            addBotMessage(botResponse);
        } catch (error) {
            console.error('Embed AI Chatbot Error:', error);
            hideTyping();
            addBotMessage('Sorry, I encountered an error. Please try again.');
        } finally {
            sendBtn.disabled = false;
        }
    }

    // Toggle chat window
    function toggleChat() {
        isOpen = !isOpen;
        bubble.classList.toggle('open', isOpen);
        window_.classList.toggle('open', isOpen);

        if (isOpen && messages.length === 0) {
            // Add welcome message on first open
            setTimeout(() => {
                addBotMessage(config.welcomeMessage);
            }, 300);
        }

        if (isOpen) {
            setTimeout(() => input.focus(), 300);
        }
    }

    // Event listeners
    bubble.addEventListener('click', toggleChat);

    sendBtn.addEventListener('click', () => {
        sendMessage(input.value);
    });

    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage(input.value);
        }
    });

    // Expose API for external control
    window.EmbedAIChatbot = {
        open: () => { if (!isOpen) toggleChat(); },
        close: () => { if (isOpen) toggleChat(); },
        sendMessage: sendMessage,
        getMessages: () => [...messages],
    };

})();
