import { replaceGallery4Outfit } from './gallery4-outfit.js';

// Snapshot of all gallery4 Markdown files without a matching PNG, shuffled once.
// Source paths are relative to gpt-gallery/sites/gallery4/images; runtime uses only this snapshot.
export const GALLERY4_ENTRIES = Object.freeze([
  {
    "source": "The Witcher/Ciri.md",
    "sha256": "31a100cdf431bd23031ed057d76ff171159dab53fc6bdd7fdace3edea35a06f6",
    "prompt": "以《The Witcher》的Ciri為主角，胸部圓潤，半寫實日系動畫風格人像，保留超寫實的真人肌膚質感、細微毛孔與細膩的臉部五官，保留原角色的銀白色束髮、綠色眼眸與臉部疤痕與白色、棕色配色，維持20年齡感，身穿白色修身長袖上衣，搭配超高腰百褶迷你裙，以白色為主色、棕色作滾邊和配件點綴，採用雪紡材質、異材質拼接，搭配同色不透膚內襯結構，花瓣裙襬、小幅雙側開衩與俐落拉鍊，配繫帶皮鞋；以明確成年20歲的未來造型呈現，成熟五官與成人身形，服裝完整覆蓋胸部、臀部及私密部位；場景為山城觀景平臺，晴朗秋日下午，清澈自然光與暖色輪廓光，神情寧靜、若有所思，略高視角全身以環境引導線襯托人物的構圖，側身站立、輕抬手腕、目光沿著角色特效延伸，搭配長劍周圍的翠綠色時空裂隙光紋，特效避開臉部與標示文字，右下保留乾淨留白，真實攝影質感，精緻構圖，細節豐富，4K，高品質畫面，直式 9:16。右下或左下空白較多處，以清晰簡潔的字體標示「Ciri《The Witcher》」，文字較長時分成兩行，保留邊距且不遮擋人物。"
  },
  {
    "source": "The Witcher/Yennefer of Vengerberg.md",
    "sha256": "6e10ce72309b8c672437d32e1dd65fe66ab81bf616113865c584817b6dd72b06",
    "prompt": "以《The Witcher》的Yennefer of Vengerberg為主角，胸部圓潤，半寫實日系動畫風格人像，保留超寫實的真人肌膚質感、細微毛孔與細膩的臉部五官，保留原角色的黑色波浪長髮、紫色眼眸與黑曜石星形項鍊與黑色、白色配色，維持20年齡感，身穿黑色修身長袖上衣，搭配低腰A字迷你裙，以黑色為主色、白色作滾邊和配件點綴，採用歐根紗材質、單層，搭配同色不透膚內襯結構，花瓣裙襬、小幅側開衩與金屬扣飾，配低跟短靴；以明確成年20歲的未來造型呈現，成熟五官與成人身形，服裝完整覆蓋胸部、臀部及私密部位；場景為寬敞的木造外廊，小雨中的午後，屋簷下柔和反射光，神情明朗、眼神有活力，略高視角全身人物略偏左的縱向構圖，雙腳穩定站立、雙手在身前引導角色特效，搭配掌間盤旋的紫色傳送魔法光霧，特效避開臉部與標示文字，右下保留乾淨留白，真實攝影質感，精緻構圖，細節豐富，4K，高品質畫面，直式 9:16。右下或左下空白較多處，以清晰簡潔的字體標示「Yennefer of Vengerberg《The Witcher》」，文字較長時分成兩行，保留邊距且不遮擋人物。"
  },
  {
    "source": "The Witcher/Keira Metz.md",
    "sha256": "a0ca4d298a571ca952ffc44ed181aa4911fe50abf4b7150f479f990566d3e095",
    "prompt": "以《The Witcher》的Keira Metz為主角，胸部圓潤，半寫實日系動畫風格人像，保留超寫實的真人肌膚質感、細微毛孔與細膩的臉部五官，保留原角色的金色長髮、淺色眼眸與綠色魔法配件與綠色、金色配色，維持20年齡感，身穿綠色合身立領無袖上衣，搭配高腰傘狀迷你裙，以綠色為主色、金色作滾邊和配件點綴，採用緞面材質、異材質拼接結構，花瓣裙襬、小幅前開衩與金屬鏈條腰飾，配細帶低跟鞋；以明確成年20歲的未來造型呈現，成熟五官與成人身形，服裝完整覆蓋胸部、臀部及私密部位；場景為臨海白色露臺，晴朗午後，通透的海面反射光，神情溫柔、笑意自然，略低視角全身保留頭頂與腳下空間的構圖，一腳微向側方點地、雙臂自然舒展，呈現有動勢的站姿，搭配掌邊浮動的暖金色螢火光球，特效避開臉部與標示文字，左下保留乾淨留白，真實攝影質感，精緻構圖，細節豐富，4K，高品質畫面，直式 9:16。右下或左下空白較多處，以清晰簡潔的字體標示「Keira Metz《The Witcher》」，文字較長時分成兩行，保留邊距且不遮擋人物。"
  }
].map(entry => Object.freeze(entry)));

export const GALLERY4_SIZE = GALLERY4_ENTRIES.length;

export function generateGallery4Batch(_selection, random = Math.random) {
  return GALLERY4_ENTRIES.map(entry => replaceGallery4Outfit(entry.prompt, random));
}
