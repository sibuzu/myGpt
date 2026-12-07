import { generateZeroGravityOutfit } from './zero-gravity-outfit.js';

export function replaceGallery4Outfit(prompt, random = Math.random) {
  // Stop at the first skirt; do not cross a sentence or rewrite a generated outfit.
  return prompt.replace(/身穿(?![（(]\s*迷你裙[：:])[^。；;\n]*?迷你裙/gu, () => {
    const pick = options => options[Math.floor(random() * options.length)];
    const { design, top } = generateZeroGravityOutfit(pick);
    return `身穿(迷你裙： ${design.filter(Boolean).join('、')}；上衣: ${top})`;
  });
}
