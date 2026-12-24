// Customer chat. The AI answer is replaced by our own text (mocking),
// because a real AI answer costs money and is different every time.
const { test, expect } = require('../fixtures/orion');
const lengths = require('../test-data/message-lengths.json');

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

  test('TC15 customer asks a question and gets an answer', { tag: '@smoke' }, async ({ chatPage, photo }) => {
    await chatPage.ask('What is the annual fee?');
    await expect(chatPage.messages.filter({ hasText: 'What is the annual fee?' })).toBeVisible();
    await expect(chatPage.messages.last()).toHaveText('This is a test answer.');
    await photo('15-chat-answer');
  });

  test('TC16 Enter sends, Shift+Enter makes a new line', { tag: '@regression' }, async ({ chatPage }) => {
    await chatPage.messageBox.fill('Line one');
    await chatPage.messageBox.press('Shift+Enter');
    await expect(chatPage.messageBox).toHaveValue('Line one\n');
    await chatPage.messageBox.press('Enter');
    await expect(chatPage.messages.last()).toHaveText('This is a test answer.');
  });

  test('TC17 empty message cannot be sent', { tag: '@regression' }, async ({ chatPage }) => {
    await expect(chatPage.sendButton).toBeDisabled();
    await chatPage.messageBox.fill('     ');
    await expect(chatPage.sendButton).toBeDisabled();
  });

  // Data-driven: ORION allows at most 1000 letters
  for (const row of lengths) {
    test(`TC18 typing ${row.typed} letters keeps ${row.kept}`, { tag: '@regression' }, async ({ chatPage }) => {
      await chatPage.messageBox.fill('a'.repeat(row.typed));
      await expect(chatPage.letterCount).toContainText(`${row.kept}/1000`);
    });
  }

  test('TC19 customer can close the chat with Escape', { tag: '@regression' }, async ({ page, chatPage }) => {
    await page.keyboard.press('Escape');
    await expect(chatPage.panel).toBeHidden();
  });
});
