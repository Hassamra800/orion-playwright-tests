// Customer chat. The AI answer is replaced by our own text (mocking),
// because a real AI answer costs money and is different every time.
const { test, expect } = require('../fixtures/orion');

test.describe('Customer chat', () => {
  test.beforeEach(async ({ page, chatPage }) => {
    // Pretend to be the chat server
    await page.routeWebSocket('**/ws/chat**', (socket) => {
      socket.send(JSON.stringify({ type: 'session', conversation_id: 'test-chat' }));
      socket.onMessage((text) => {
        const message = JSON.parse(text);
        if (message.type === 'message') {
          socket.send(JSON.stringify({ type: 'answer', id: '1', text: 'This is a test answer.' }));
        }
      });
    });
    await chatPage.open();
  });

  test('TC09 customer asks a question and gets an answer', { tag: '@smoke' }, async ({ chatPage, photo }) => {
    await expect(chatPage.sendButton).toBeDisabled(); // an empty message cannot be sent
    await chatPage.ask('What is the annual fee?');
    await expect(chatPage.messages.filter({ hasText: 'What is the annual fee?' })).toBeVisible();
    await expect(chatPage.messages.last()).toHaveText('This is a test answer.');
    await photo('09-chat-answer');
  });
});
