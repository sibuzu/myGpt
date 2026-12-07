import assert from 'node:assert/strict';
import test from 'node:test';
import { GALLERY4_REPLACE_LIST, applyPromptReplacements } from '../gallery4_replace.js';
import { generateGallery4Batch } from '../prompt-generator.js';
import { GALLERY4_ENTRIES } from '../prompt-generators/gallery4.js';

test('editable rules replace every occurrence and delete phrases', () => {
  const examples = [
    { from: '4K', to: '8K' },
    { from: '真實攝影質感', to: '電影攝影質感' },
    { from: '胸部圓潤，', to: '' }
  ];
  assert.equal(applyPromptReplacements('4K，胸部圓潤，真實攝影質感，4K', examples), '8K，電影攝影質感，8K');
  assert.equal(applyPromptReplacements('保留原文', examples), '保留原文');
  assert.ok(GALLERY4_REPLACE_LIST.every(rule => typeof rule.from === 'string' && rule.from.length > 0 && typeof rule.to === 'string'));
});

test('rules are sequential literal replacements, including regex symbols and dollar signs', () => {
  const rules = [{ from: 'a.b', to: '$&' }, { from: '$&', to: '$1' }, { from: '刪除', to: '' }];
  assert.equal(applyPromptReplacements('a.b aXb a.b 刪除', rules), '$1 aXb $1 ');
  assert.equal(applyPromptReplacements('4k 4K', [{ from: '4K', to: '8K' }]), '4k 8K');
  assert.equal(applyPromptReplacements('保留', []), '保留');
  assert.throws(() => applyPromptReplacements('原文', [{ from: '', to: '插入' }]), /from/);
});

test('replacement preserves pasted image payloads and the fixed gallery4 snapshot', () => {
  const image = '![Image 1](data:image/png;base64,4K胸部圓潤，)\n';
  assert.equal(applyPromptReplacements(image + '4K', [{ from: '4K', to: '8K' }]), image + '8K');
  const before = GALLERY4_ENTRIES.map(entry => entry.prompt);
  generateGallery4Batch().forEach(prompt => applyPromptReplacements(prompt));
  assert.deepEqual(GALLERY4_ENTRIES.map(entry => entry.prompt), before);
});
