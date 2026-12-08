import assert from 'node:assert/strict';
import test from 'node:test';
import { GALLERY4_REPLACE_LIST, applyPromptReplacements } from '../gallery4_replace.js';
import { generateGallery4Batch } from '../prompt-generator.js';

// A local panel harness: no browser messages or network requests are sent.
class Element {
  children = [];
  listeners = new Map();
  textContent = '';
  value = '';
  title = '';
  disabled = false;
  hidden = false;
  get innerText() { return this.textContent; }
  set innerHTML(value) { this.children = []; this.textContent = value; }
  appendChild(child) { this.children.push(child); }
  querySelector(selector) { return this.children.find(child => `.${child.className}` === selector); }
  querySelectorAll() { return []; }
  focus() {}
  dispatchEvent() {}
  reportValidity() { return Number.isInteger(this.valueAsNumber) && this.valueAsNumber > 0; }
  addEventListener(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(callback);
  }
  async trigger(type) {
    for (const callback of this.listeners.get(type) ?? []) await callback({ target: this });
  }
}

test('message-selected styles preview counts and directly append their batches to the queue', async t => {
  const previousDocument = globalThis.document;
  const previousChrome = globalThis.chrome;
  t.after(() => {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousChrome === undefined) delete globalThis.chrome;
    else globalThis.chrome = previousChrome;
  });
  const elements = new Map();
  const getElement = id => {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  };
  let ready;
  let onMessage;
  globalThis.document = {
    getElementById: getElement,
    createElement: () => new Element(),
    createRange: () => ({ selectNodeContents() {}, collapse() {} }),
    querySelectorAll: () => [],
    addEventListener: (type, callback) => { if (type === 'DOMContentLoaded') ready = callback; }
  };
  globalThis.chrome = {
    runtime: { getManifest: () => ({ version: 'test' }), onMessage: { addListener(callback) { onMessage = callback; } } },
    storage: { local: { get: async () => ({}), set: async () => {} } },
    tabs: { query: () => { throw new Error('The harness must not send queued prompts'); } }
  };
  getElement('promptStyle').value = 'natural';
  getElement('promptCount').valueAsNumber = 1;
  await import('../sidepanel.js');
  ready();

  const style = getElement('promptStyle');
  const count = getElement('promptCount');
  const status = getElement('promptStatus');
  const queue = getElement('promptList');
  const input = getElement('messageInput');
  const text = () => input.querySelector('.text-container');
  style.value = 'life-story';
  await style.trigger('change');
  assert.equal(count.disabled, true);
  assert.equal(getElement('promptHelp').hidden, false);
  assert.equal(status.textContent, '將產生 160 個 prompt。');

  // The style uses the message selection even when the unrelated count is invalid.
  count.valueAsNumber = NaN;
  text().textContent = '1';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 1 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 1);
  assert.match(queue.children[0].textContent, /^1\. 001｜河畔花店的清晨/);
  assert.equal(status.textContent, '已產生 1 個 prompt，已加入 queue。');
  assert.equal(text().textContent, '1');

  text().textContent = '1, 10-15, 45-';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 123 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 124);
  assert.match(queue.children[2].textContent, /^3\. 010｜竹影下的紙藝廊/);
  assert.match(queue.children.at(-1).textContent, /^124\. 160｜港灣音樂露台的夕光/);

  text().textContent = '1, 161';
  await getElement('genPromptBtn').trigger('click');
  assert.match(status.textContent, /編號須介於/);
  assert.equal(queue.children.length, 124);

  text().textContent = '';
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 284);
  assert.equal(status.textContent, '已產生 160 個 prompt，已加入 queue。');

  await getElement('clearQueue').trigger('click');
  t.mock.method(Math, 'random', () => 0.999);
  style.value = 'anime-dress';
  await style.trigger('change');
  assert.equal(count.disabled, true);
  assert.equal(getElement('promptHelp').hidden, false);
  assert.match(getElement('promptHelp').textContent, /56#1 - 57#4/);
  assert.equal(status.textContent, '將產生 248 個 prompt。');

  text().textContent = '63#4';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 1 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 1);
  assert.match(queue.children[0].textContent, /^1\. 63#4｜山城鐘樓的暮色/);
  assert.equal(status.textContent, '已產生 1 個 prompt，已加入 queue。');

  text().textContent = '56#1 - 57#4';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 8 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 9);
  assert.match(queue.children[1].textContent, /^2\. 56#1｜/);
  assert.match(queue.children.at(-1).textContent, /^9\. 57#4｜/);
  assert.equal(status.textContent, '已產生 8 個 prompt，已加入 queue。');
  assert.equal(text().textContent, '56#1 - 57#4');

  text().textContent = '67#1';
  await getElement('genPromptBtn').trigger('click');
  assert.match(status.textContent, /角色編號須介於/);
  assert.equal(queue.children.length, 9);

  text().textContent = '';
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 257);
  assert.equal(status.textContent, '已產生 248 個 prompt，已加入 queue。');

  await getElement('clearQueue').trigger('click');
  style.value = 'anime-complete';
  await style.trigger('change');
  assert.equal(count.disabled, true);
  assert.equal(getElement('promptHelp').hidden, false);
  assert.match(getElement('promptHelp').textContent, /56#1 - 57#4/);
  assert.doesNotMatch(getElement('promptHelp').textContent, /10%|胸部圓潤/);
  assert.equal(status.textContent, '將產生 248 個 prompt。');

  text().textContent = '56#1 - 57#4';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 8 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 8);
  assert.match(queue.children[0].textContent, /^1\. 56#1｜/);
  assert.match(queue.children.at(-1).textContent, /^8\. 57#4｜/);
  assert.equal(status.textContent, '已產生 8 個 prompt，已加入 queue。');

  text().textContent = '63#4';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 1 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 9);
  assert.match(queue.children.at(-1).textContent, /^9\. 63#4｜/);

  text().textContent = '1';
  await getElement('genPromptBtn').trigger('click');
  assert.match(status.textContent, /編號格式錯誤/);
  assert.equal(queue.children.length, 9);

  text().textContent = '';
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 257);
  assert.equal(status.textContent, '已產生 248 個 prompt，已加入 queue。');

  for (const styleName of ['anime-dress', 'anime-complete']) {
    await getElement('clearQueue').trigger('click');
    style.value = styleName;
    await style.trigger('change');
    assert.match(getElement('promptHelp').textContent, /全部 248 個/);
    assert.match(getElement('promptHelp').textContent, /1–66/);
    assert.match(getElement('promptHelp').textContent, /12、20、46、48 已停用/);
    assert.match(getElement('promptHelp').textContent, /64：禰豆子、65：胡蝶忍、66：甘露寺蜜璃/);

    text().textContent = '64#1-66#4';
    await input.trigger('input');
    assert.equal(status.textContent, '將產生 12 個 prompt。');
    await getElement('genPromptBtn').trigger('click');
    assert.equal(queue.children.length, 12);
    assert.match(queue.children[0].textContent, /^1\. 64#1｜/);
    assert.match(queue.children.at(-1).textContent, /^12\. 66#4｜/);

    text().textContent = '12#1';
    await input.trigger('input');
    assert.match(status.textContent, /角色編號 12 已停用/);
    await getElement('genPromptBtn').trigger('click');
    assert.equal(queue.children.length, 12);

    text().textContent = '66#4';
    await input.trigger('input');
    assert.equal(status.textContent, '將產生 1 個 prompt。');
    await getElement('genPromptBtn').trigger('click');
    assert.equal(queue.children.length, 13);
    assert.match(queue.children.at(-1).textContent, /^13\. 66#4｜/);
    text().textContent = '';
  }

  await getElement('clearQueue').trigger('click');
  style.value = 'fallen-angel';
  await style.trigger('change');
  assert.equal(count.disabled, true);
  assert.match(getElement('promptHelp').textContent, /全部 42 位/);
  assert.equal(status.textContent, '將產生 42 個 prompt。');

  text().textContent = 'Elsa, 5，艾莎';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 2 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 2);
  assert.match(queue.children[0].textContent, /^1\. Ariel as a Dark/);
  assert.match(queue.children[1].textContent, /^2\. Elsa \(adult\) as/);
  assert.equal(text().textContent, 'Elsa, 5，艾莎');

  text().textContent = 'Elsa, 43';
  await input.trigger('input');
  assert.match(status.textContent, /角色編號須介於 1–42/);
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 2);

  await getElement('clearQueue').trigger('click');
  text().textContent = '""';
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 42);
  assert.match(queue.children.at(-1).textContent, /^42\. Shampoo as a Dark/);
  assert.equal(status.textContent, '已產生 42 個 prompt，已加入 queue。');
  text().textContent = '';

  style.value = 'life-story';
  await style.trigger('change');
  assert.equal(status.textContent, '將產生 160 個 prompt。');
  assert.match(getElement('promptHelp').textContent, /原始編號/);

  style.value = 'natural';
  await style.trigger('change');
  assert.equal(count.disabled, false);
  assert.equal(getElement('promptHelp').hidden, true);
  assert.equal(status.textContent, '');

  // The random style follows the existing single-input and multi-prompt queue flow.
  await getElement('clearQueue').trigger('click');
  style.value = 'zero-gravity';
  await style.trigger('change');
  assert.equal(count.disabled, false);
  assert.equal(getElement('promptHelp').hidden, true);
  count.valueAsNumber = 3;
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 3);
  for (const item of queue.children) assert.match(item.textContent, /獨立生圖：一位氣質/);

  const previousWindow = globalThis.window;
  const previousInputEvent = globalThis.InputEvent;
  t.after(() => {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousInputEvent === undefined) delete globalThis.InputEvent;
    else globalThis.InputEvent = previousInputEvent;
  });
  globalThis.window = { getSelection: () => ({ removeAllRanges() {}, addRange() {} }) };
  globalThis.InputEvent = class {};
  count.valueAsNumber = 1;
  await getElement('genPromptBtn').trigger('click');
  assert.match(text().textContent, /地點： 無重力空間/);
  assert.ok(text().textContent.endsWith('\n畫面比例： 9:16'));
  assert.equal(queue.children.length, 3);

  await getElement('clearQueue').trigger('click');
  style.value = 'zero-gravity-3';
  await style.trigger('change');
  assert.equal(count.disabled, false);
  assert.equal(getElement('promptHelp').hidden, true);
  count.valueAsNumber = 3;
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 3);
  for (const item of queue.children) assert.match(item.textContent, /獨立生圖：一位氣質/);
  count.valueAsNumber = 1;
  await getElement('genPromptBtn').trigger('click');
  assert.match(text().textContent, /^獨立生圖：一位氣質[^，]+的成年日本年輕女性，身穿/);
  assert.ok(text().textContent.endsWith('，在無重力空間的天空，細膩寫實，細節豐富，4K，高品質畫面，直式 9:16 。'));
  assert.doesNotMatch(text().textContent, /\n/);
  assert.equal(queue.children.length, 3);

  await getElement('clearQueue').trigger('click');
  style.value = 'zero-gravity-2';
  await style.trigger('change');
  assert.equal(count.disabled, false);
  assert.equal(getElement('promptHelp').hidden, true);
  count.valueAsNumber = 3;
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 3);
  for (const item of queue.children) assert.match(item.textContent, /獨立生圖： 9:16，/);
  count.valueAsNumber = 1;
  await getElement('genPromptBtn').trigger('click');
  assert.equal(text().textContent.split('\n\n').length, 2);
  assert.match(text().textContent, /＋.+迷你裙（.+），無重力空間，天空。$/);
  assert.equal(queue.children.length, 3);

  await getElement('clearQueue').trigger('click');
  style.value = 'deep-v-fantasy';
  await style.trigger('change');
  assert.equal(count.disabled, false);
  count.valueAsNumber = 1;
  t.mock.method(Math, 'random', () => 0);
  await getElement('genPromptBtn').trigger('click');
  assert.match(text().textContent.split('\n')[1], /^A Light Celestial Ascended Angel Without Angel Wings and Halo\. /);

  t.mock.method(Math, 'random', () => 0.999);
  await getElement('genPromptBtn').trigger('click');
  const fantasyPrompt = text().textContent;
  const [fantasyTitle, fantasyDescription] = fantasyPrompt.split('\n');
  assert.match(fantasyTitle, /^@生圖 日系唯美幻想 × [^×]+ × [^×]+$/);
  assert.match(fantasyDescription, /^A Dark Celestial Fallen Angel Without Angel Wings and Halo\. .+，半寫實日系動畫風格人像，/);
  assert.equal(queue.children.length, 0);
  count.valueAsNumber = 3;
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 3);
  for (const [index, item] of queue.children.entries()) {
    assert.equal(item.textContent, `${index + 1}. ${fantasyPrompt.slice(0, 20)}...`);
  }
  assert.equal(text().textContent, fantasyPrompt);

  // gallery4 always queues its full fixed batch, ignoring both count and selection.
  await getElement('clearQueue').trigger('click');
  style.value = 'gallery4';
  text().textContent = 'invalid selection: 99#999';
  count.valueAsNumber = NaN;
  await style.trigger('change');
  assert.equal(count.disabled, true);
  assert.equal(status.textContent, '將產生 3 個 prompt。');
  assert.equal(getElement('promptHelp').hidden, true);
  assert.equal(getElement('promptHelp').textContent, '');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 3);
  assert.equal(status.textContent, '已產生 3 個 prompt，已加入 queue。');
  const firstGallery4 = queue.children.map(item => item.textContent.replace(/^\d+\. /, ''));
  text().textContent = 'another message';
  await input.trigger('input');
  assert.equal(status.textContent, '將產生 3 個 prompt。');
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 6);
  assert.deepEqual(queue.children.slice(3).map(item => item.textContent.replace(/^\d+\. /, '')), firstGallery4);
  assert.equal(text().textContent, 'another message');
  style.value = 'natural';
  await style.trigger('change');
  assert.equal(count.disabled, false);
  assert.equal(getElement('promptHelp').hidden, true);

  // Exercise the actual send boundary using local Chrome stubs only.
  await getElement('clearQueue').trigger('click');
  const originalRules = [...GALLERY4_REPLACE_LIST];
  t.after(() => { GALLERY4_REPLACE_LIST.splice(0, GALLERY4_REPLACE_LIST.length, ...originalRules); });
  GALLERY4_REPLACE_LIST.push(
    { from: '測試原文', to: '測試替換' },
    { from: '以《', to: '畫出《' },
    { from: '獨立生圖：', to: '不應替換：' },
    { from: '001｜', to: '不應替換故事｜' }
  );
  const manualText = '測試原文，4K，胸部圓潤，真實攝影質感，4K';
  style.value = 'gallery4';
  await style.trigger('change');
  text().textContent = manualText;
  await getElement('sendMsg').trigger('click');
  assert.match(queue.children[0].textContent, /測試原文，4K，胸部圓潤/);
  const sent = [];
  globalThis.chrome.tabs.query = async () => [{ id: 1 }];
  globalThis.chrome.tabs.sendMessage = async (id, message) => { sent.push({ id, ...message }); };
  t.mock.method(Math, 'random', () => 0);
  t.mock.method(globalThis, 'setTimeout', callback => { callback(); return 0; });
  await onMessage({ type: 'stateChange', state: 'input-mode' }, {}, () => {});
  assert.deepEqual(sent, [{ id: 1, action: 'sendMsg', text: manualText }]);
  assert.equal(queue.children.length, 0);

  // A queued gallery4 prompt keeps its scope when the selected style changes.
  await onMessage({ type: 'stateChange', state: 'busy' }, {}, () => {});
  const expectedGallery = generateGallery4Batch('', () => 0)[0];
  await getElement('genPromptBtn').trigger('click');
  assert.equal(queue.children.length, 3);
  style.value = 'natural';
  await style.trigger('change');
  await onMessage({ type: 'stateChange', state: 'input-mode' }, {}, () => {});
  assert.equal(sent[1].text, applyPromptReplacements(expectedGallery));
  assert.notEqual(sent[1].text, expectedGallery);
  assert.equal(queue.children.length, 2);

  // Random-style prompts also bypass the table, even with gallery4 selected later.
  await onMessage({ type: 'stateChange', state: 'busy' }, {}, () => {});
  await getElement('clearQueue').trigger('click');
  style.value = 'zero-gravity';
  count.valueAsNumber = 2;
  await style.trigger('change');
  await getElement('genPromptBtn').trigger('click');
  style.value = 'gallery4';
  await style.trigger('change');
  await onMessage({ type: 'stateChange', state: 'input-mode' }, {}, () => {});
  assert.match(sent[2].text, /^獨立生圖：/);
  assert.doesNotMatch(sent[2].text, /不應替換：/);
  assert.equal(queue.children.length, 1);

  // Other batch styles use the same queue without gallery4 replacements.
  await onMessage({ type: 'stateChange', state: 'busy' }, {}, () => {});
  await getElement('clearQueue').trigger('click');
  style.value = 'life-story';
  text().textContent = '1';
  await style.trigger('change');
  await getElement('genPromptBtn').trigger('click');
  style.value = 'gallery4';
  await style.trigger('change');
  await onMessage({ type: 'stateChange', state: 'input-mode' }, {}, () => {});
  assert.match(sent[3].text, /^001｜/);
  assert.doesNotMatch(sent[3].text, /不應替換故事/);
  assert.equal(queue.children.length, 0);
});
