// Shared skirt and top choices for 無重力 and gallery4.
const topOptions = [
  '修身襯衫', '精緻針織衫', '絲緞上衣', '馬甲上衣', '短版低胸背心',
  '細肩帶上衣', '斜肩帶上衣', '露肩上衣', '短版套裝上衣',
  '掛脖上衣', '削肩上衣', '平口抹胸', '方領上衣', '深V領上衣',
  '裹身式上衣', '交叉綁帶上衣', '繞頸露背上衣', '不對稱剪裁上衣', '抽繩抓皺上衣',
  '泡泡袖上衣', '燈籠袖上衣', '荷葉邊上衣', '蝴蝶結上衣',
  '開襟衫', '罩衫', '短版外套','短版背心','改良式短版和服','改良式短版旗袍','改良式短版洋裝'
];
const skirtOptions = [
  ['一般迷你', '短版迷你', '超迷你'],
  ['低腰', '中腰', '高腰', '超高腰', ''],
  ['平口裙襬', '斜口裙襬', '波浪裙襬', '花瓣裙襬', '鋸齒裙襬', ''],
  ['無開衩', '側開衩', '前開衩', '雙側開衩', ''],
  ['蕾絲', '薄紗', '真絲', '歐根紗', '雪紡', ''],
  ['單層', '雙層', '多層', '異材質拼接', '可拆卸裝飾結構', ''],
  ['蝴蝶結', '金屬扣', '隱形拉鍊', '手工刺繡', '水晶', '珍珠', '立體花朵', '金屬鍊飾', ''],
  ['修身', '直筒', 'A字', '傘狀', '蓬鬆', '']
];

export function generateZeroGravityOutfit(pick) {
  const design = skirtOptions.map(options => options.length ? pick(options) : '');
  // Mixed-material construction needs a second, distinct fabric.
  if (design[5] === '異材質拼接' && design[4]) {
    const otherMaterials = skirtOptions[4].filter(material => material && material !== design[4]);
    if (otherMaterials.length) design[4] += `與${pick(otherMaterials)}`;
  }
  const top = pick(topOptions);
  return { design, top };
}
