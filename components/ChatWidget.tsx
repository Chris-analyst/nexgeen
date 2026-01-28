'use client';

import { useEffect } from 'react';

export default function ChatWidget() {
  useEffect(() => {
    // Only initialize on client side
    if (typeof window === 'undefined') return;

    // Prevent duplicate initialization
    if (document.querySelector('#n8n-chat-stylesheet')) {
      return;
    }

    // Load n8n chat stylesheet
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css';
    link.id = 'n8n-chat-stylesheet';
    document.head.appendChild(link);

    // Load n8n chat script module
    const script = document.createElement('script');
    script.type = 'module';
    script.text = `
      import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';

      // Initialize the chat with NexGeen branding
      createChat({
        webhookUrl: 'https://n8n.lowcodedesigners.com/webhook/ed8b3506-0c9b-4097-9b6d-6c2aa61ebd6e/chat',

        // NexGeen branding colors
        theme: {
          chatButton: {
            backgroundColor: '#F8FF00',
            color: '#001A33',
          },
          userMessage: {
            backgroundColor: '#001A33',
            color: '#F8FF00',
          },
          botMessage: {
            backgroundColor: '#f3f4f6',
            color: '#1f2937',
          },
        },

        // Welcome messages
        showWelcomeScreen: true,
        welcomeMessages: [
          'Hi there! 👋',
          'Welcome to NexGeen! How can I help you today?'
        ],

        // Session persistence
        loadPreviousSession: true,
      });
    `;

    document.head.appendChild(script);

    // Cleanup
    return () => {
      const stylesheet = document.querySelector('#n8n-chat-stylesheet');
      if (stylesheet) {
        stylesheet.remove();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return null;
}
