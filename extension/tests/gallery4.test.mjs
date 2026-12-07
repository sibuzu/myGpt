import assert from 'node:assert/strict';
import test from 'node:test';
import { GALLERY4_ENTRIES } from '../prompt-generators/gallery4.js';
import { GALLERY4_SIZE, generateGallery4Batch } from '../prompt-generator.js';
import { replaceGallery4Outfit } from '../prompt-generators/gallery4-outfit.js';
import { createZeroGravityGenerator } from '../prompt-generators/zero-gravity.js';
import { generateZeroGravityOutfit } from '../prompt-generators/zero-gravity-outfit.js';

test('gallery4 keeps the 3 source prompts and order while redrawing outfits on each generation', () => {
  const originals = GALLERY4_ENTRIES.map(entry => entry.prompt);
  assert.equal(GALLERY4_SIZE, 3);
  assert.equal(new Set(GALLERY4_ENTRIES.map(entry => entry.source)).size, 3);
  const first = generateGallery4Batch('', () => 0);
  const second = generateGallery4Batch('', () => 0.999);
  assert.equal(first.length, 3);
  assert.equal(new Set(first).size, 3);
  assert.notDeepEqual(first, second);
  const withoutClothes = prompt => prompt
    .replace(/身穿\(迷你裙：[\s\S]*?\)/u, '身穿<服裝>')
    .replace(/身穿[^。；;\n]*?迷你裙/u, '身穿<服裝>');
  first.forEach((prompt, index) => {
    assert.match(prompt, /身穿\(迷你裙： .+；上衣: .+\)/u);
    assert.equal(withoutClothes(prompt), withoutClothes(originals[index]));
    assert.equal(withoutClothes(second[index]), withoutClothes(originals[index]));
  });

  // A queue consumer cannot change the snapshot or any future batch.
  first.reverse();
  first.pop();
  assert.deepEqual(generateGallery4Batch('', () => 0.999), second);
  assert.deepEqual(GALLERY4_ENTRIES.map(entry => entry.prompt), originals);
  assert.throws(() => { GALLERY4_ENTRIES[0].prompt = 'changed'; }, TypeError);
});

test('gallery4 only replaces the clothing span and preserves the rest of the sentence', () => {
  const source = '角色，身穿紅色合身立領無袖上衣，搭配中腰傘狀迷你裙，以紅色為主色；場景保持。';
  const expected = '角色，身穿(迷你裙： 一般迷你、低腰、平口裙襬、無開衩、蕾絲、單層、蝴蝶結、修身；上衣: 修身襯衫)，以紅色為主色；場景保持。';
  assert.equal(replaceGallery4Outfit(source, () => 0), expected);
  assert.equal(replaceGallery4Outfit(expected, () => assert.fail('Already converted outfits must stay unchanged')), expected);
  for (const prompt of ['身穿紅色連身裙；場景內有迷你裙展示。', '身穿紅衣。遠處展示迷你裙。', '沒有服裝片段']) {
    assert.equal(replaceGallery4Outfit(prompt, () => assert.fail('No replacement needs no draws')), prompt);
  }
});

test('gallery4 and zero-gravity use the same outfit sampler, including omitted choices', () => {
  for (const random of [() => 0, () => 0.999]) {
    const pick = options => options[Math.floor(random() * options.length)];
    const zero = createZeroGravityGenerator({ pick }).generate().split('\n');
    const skirt = zero[3];
    const top = zero[4].slice(0, -1);
    assert.equal(replaceGallery4Outfit('身穿上衣，搭配迷你裙', random), `身穿(${skirt}；${top})`);
  }
});

test('the shared fabric list uses the requested materials and distinct mixed fabrics', () => {
  let fabrics;
  const outfit = generateZeroGravityOutfit(options => {
    if (options.includes('異材質拼接')) return '異材質拼接';
    if (options.includes('歐根紗') && options.includes('')) fabrics = [...options];
    return options[0];
  });
  assert.deepEqual(fabrics, ['蕾絲', '薄紗', '真絲', '歐根紗', '雪紡', '']);
  assert.equal(outfit.design[4], '蕾絲與薄紗');
  assert.equal(outfit.design[5], '異材質拼接');
});
