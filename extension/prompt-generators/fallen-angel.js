import { FALLEN_ANGEL_CHARACTERS } from './fallen-angel-characters.js';

export const FALLEN_ANGEL_SIZE = FALLEN_ANGEL_CHARACTERS.length;

function normalizeName(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s\p{Pd}·・]+/gu, '');
}

const characterNumbers = new Map();
FALLEN_ANGEL_CHARACTERS.forEach(({ name, chinese, aliases = [] }, index) => {
  for (const label of [name, chinese, ...aliases]) {
    characterNumbers.set(normalizeName(label), index + 1);
  }
});

export function selectFallenAngelNumbers(selection = '') {
  const text = selection.normalize('NFKC').trim();
  if (!text || text === '""' || text === '“”') {
    return FALLEN_ANGEL_CHARACTERS.map((_, index) => index + 1);
  }

  const numbers = new Set();
  for (const token of text.split(/[,、;\r\n]/).map(part => part.trim()).filter(Boolean)) {
    const range = token.match(/^(\d+)(?:\s*[-–—]\s*(\d+))?$/);
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2] ?? range[1]);
      if (start < 1 || end > FALLEN_ANGEL_SIZE || start > end) {
        throw new RangeError(`角色編號須介於 1–${FALLEN_ANGEL_SIZE}，且範圍起點不可大於終點。`);
      }
      for (let number = start; number <= end; number++) numbers.add(number);
      continue;
    }

    const number = characterNumbers.get(normalizeName(token));
    if (number === undefined) {
      throw new Error(`找不到角色「${token}」。請輸入角色的中／英文名或 1–${FALLEN_ANGEL_SIZE} 的編號。`);
    }
    numbers.add(number);
  }
  if (!numbers.size) {
    throw new Error(`請輸入角色名稱或編號，或將訊息框留空以產生全部 ${FALLEN_ANGEL_SIZE} 個。`);
  }
  return [...numbers].sort((a, b) => a - b);
}

function renderFallenAngelPrompt(character) {
  const { name, adult, look, outfit, pose, camera, wings, scene, motto } = character;
  const subject = adult ? `${name} (adult)` : name;
  const wardrobe = adult ? outfit : `Use age-appropriate, non-sexual fantasy wardrobe. ${outfit}`;

  return [
    `${subject} as a Dark Celestial Fallen Angel.\nGenerate one standalone image. ${look}`,
    'Style and lighting: photorealistic live-action dark fantasy, luxury Gothic haute couture, cinematic chiaroscuro, volumetric atmosphere and a warm golden rim light. Render real human skin with fine pores, subtle peach fuzz, natural tonal variation and translucency, restrained highlights, and lifelike facial features, irises and lips.',
    `Costume: ${wardrobe} Opaque tailored one-piece with fine gold filigree and character-specific jewelry. No skirt, train, cape or floating fabric. One golden celestial halo behind the head and two large black feathered wings behind the shoulders. ${wings}`,
    `Environment: ${scene}\nPose and hands: ${pose}\nCamera: ${camera}`,
    'Anatomy and framing: exactly two arms, two hands, two legs and five fingers per hand. Natural joints, clear limb separation and believable weight. Vertical 9:16 full-body portrait, with the entire head and both feet inside the frame. Keep open space in the upper right for the type.',
    `Place exactly these three lines of elegant gold serif lettering in the upper right:\n"${name}"\n"FALLEN ANGEL"\n"${motto}"`,
    'Avoid duplicate or disconnected limbs, fused fingers, twisted wrists, cropped feet, plastic or airbrushed skin, oily highlights, exaggerated eyes, and any extra text.'
  ].join('\n\n');
}

export function generateFallenAngelBatch(selection = '') {
  return selectFallenAngelNumbers(selection).map(number =>
    renderFallenAngelPrompt(FALLEN_ANGEL_CHARACTERS[number - 1])
  );
}
