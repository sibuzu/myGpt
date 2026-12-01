import assert from 'node:assert/strict';
import test from 'node:test';
import { FALLEN_ANGEL_CHARACTERS } from '../prompt-generators/fallen-angel-characters.js';
import { FALLEN_ANGEL_SIZE, generateFallenAngelBatch, selectFallenAngelNumbers } from '../prompt-generator.js';

test('Fallen Angel resolves roster numbers, bilingual names, aliases and ranges', () => {
  const all = Array.from({ length: 42 }, (_, index) => index + 1);
  assert.equal(FALLEN_ANGEL_SIZE, 42);
  for (const empty of [undefined, '', ' \n ', '""']) {
    assert.deepEqual(selectFallenAngelNumbers(empty), all);
  }
  for (const [index, { name, chinese, aliases = [] }] of FALLEN_ANGEL_CHARACTERS.entries()) {
    for (const label of [name, chinese, ...aliases]) {
      assert.deepEqual(selectFallenAngelNumbers(label), [index + 1], label);
    }
  }
  assert.deepEqual(
    selectFallenAngelNumbers('ＣＨＵＮ－ＬＩ、艾莎，14\n ３９–４２; Android 18 - Lazuli'),
    [14, 31, 33, 39, 40, 41, 42]
  );
  for (const invalid of ['0', '43', '17-14', '1, 42-43']) {
    assert.throws(() => selectFallenAngelNumbers(invalid), /角色編號須介於 1–42/);
  }
  assert.throws(() => generateFallenAngelBatch('Elsa, unknown'), /找不到角色「unknown」/);
  assert.throws(() => selectFallenAngelNumbers('，、'), /請輸入角色名稱或編號/);
});

test('all 42 prompts carry the series rules and distinct character-specific direction', () => {
  const prompts = generateFallenAngelBatch();
  assert.equal(prompts.length, 42);
  assert.equal(new Set(prompts).size, 42);
  for (const field of ['look', 'outfit', 'pose', 'camera', 'wings', 'scene', 'motto']) {
    assert.equal(new Set(FALLEN_ANGEL_CHARACTERS.map(character => character[field])).size, 42, field);
  }
  for (const [index, prompt] of prompts.entries()) {
    const { name, outfit, pose, camera, wings, scene, motto } = FALLEN_ANGEL_CHARACTERS[index];
    for (const text of [
      'Dark Celestial Fallen Angel', 'fine pores', 'No skirt, train', 'black feathered wings',
      'golden celestial halo', 'five fingers per hand', 'Vertical 9:16', 'both feet', 'upper right',
      `"${name}"\n"FALLEN ANGEL"\n"${motto}"`, outfit, pose, camera, wings, scene
    ]) {
      assert.ok(prompt.includes(text), `${name} / ${text}`);
    }
  }
  assert.deepEqual(generateFallenAngelBatch('Elsa, 5, 樂佩'), [prompts[0], prompts[4], prompts[13]]);
  assert.match(prompts[4], /pearl naturally in the right hand and extend the left arm/);
  assert.match(prompts[5], /age-appropriate.*High-neck rose-gold/i);
  assert.doesNotMatch(prompts[5], /deep V-neck/i);
});
