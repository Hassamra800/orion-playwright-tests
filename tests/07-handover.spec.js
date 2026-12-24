// The full story: a customer asks for a person, and an operator answers.
// Two browser windows are used at the same time. Nothing is mocked here.
const { test, expect, useSavedLogin } = require('../fixtures/orion');
const { EscalationsPage } = require('../pages/EscalationsPage');

test.use({ video: 'on' }); // always keep a video of this test

test('TC12 customer talks to a human operator', { tag: ['@smoke', '@e2e'] }, async ({ page, chatPage, browser, request, photo }) => {
  // 1. The customer asks for a person
  await chatPage.open();
  await chatPage.talkToHumanButton.click();
  await expect(chatPage.notices.last()).toContainText('Waiting for a support agent');
  await photo('12-customer-waiting');

  // 2. The operator opens a second window, already signed in
  const operatorWindow = await browser.newContext({ baseURL: 'http://localhost:5173' });
  const operatorPage = await operatorWindow.newPage();
  await useSavedLogin(operatorPage, 'operator');
  const escalations = new EscalationsPage(operatorPage);
  await escalations.open();

  // 3. Find the number of this customer's case
  const chat = await page.evaluate(() => JSON.parse(sessionStorage.getItem('orion.chat.session')));
  const login = await operatorPage.evaluate(() => JSON.parse(sessionStorage.getItem('orion.staff.session')));
  const answer = await request.get('http://localhost:8000/api/escalations', {
    headers: { Authorization: `Bearer ${login.token}` },
  });
  const cases = (await answer.json()).items;
  const caseNumber = `C-${cases.find((item) => item.conversation_id === chat.id).id}`;

  // 4. The operator accepts the case and writes a reply
  await escalations.accept(caseNumber);
  await expect(chatPage.notices.last()).toContainText('A support operator joined the chat.');
  await escalations.reply(caseNumber, 'Hello, how can I help you?');
  if (test.info().project.name === 'chromium') await operatorPage.screenshot({ path: 'evidence/12-operator-reply.png' });

  // 5. The customer sees the reply
  await expect(chatPage.messages.last()).toHaveText('Hello, how can I help you?');
  await photo('12-customer-gets-reply');
  await operatorWindow.close();
});
