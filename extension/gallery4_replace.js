// 在此新增或修改規則；送出前由上到下依序套用，區分大小寫。
// from：要找的原文（不可留空）；to：替換文字，空字串 '' 表示刪除。
export const GALLERY4_REPLACE_LIST = [
  { from: '以明確成年20歲的未來造型呈現，成熟五官與成人身形，服裝完整覆蓋胸部、臀部及私密部位；', to: '' },
  { from: '，搭配同色不透膚內襯結構', to: '' },
  { from: '，搭配同色內襯結構', to: '' },
  { from: '棉質', to: '雪紡' },
  { from: '丹寧', to: '蕾絲' },
  { from: '皮革', to: '薄紗' },
  { from: '緞面', to: '歐根紗' },
  { from: '不透膚', to: '' },
  { from: '真實攝影質感，', to: '低機位仰拍，真實攝影質感，' },
  { from: '不遮擋人物。', to: '不遮擋人物。手指要正確。' },
  { from: '回首望向鏡頭', to: '微略回首' }
];

export function applyPromptReplacements(message, rules = GALLERY4_REPLACE_LIST) {
  // Preserve the Markdown image payloads consumed by content.js, including base64 data.
  return message.split(/(!\[.*?\]\(.*?\)\n)/g).map((part, index) => {
    if (index % 2 === 1) return part;
    for (const { from, to } of rules) {
      if (typeof from !== 'string' || !from || typeof to !== 'string') {
        throw new TypeError('gallery4_replace.js：from 必須是非空文字，to 必須是文字（可為空字串）。');
      }
      // Literal matching and replacement: regex characters and $ sequences are plain text.
      part = part.split(from).join(to);
    }
    return part;
  }).join('');
}
