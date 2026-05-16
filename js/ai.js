/** ai.js - Gemini API 連携 */
const AI = (() => {
  const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
  const MODEL = 'gemini-2.5-flash';
  const SYS = `あなたは日本の優秀な管理栄養士です。ユーザーが入力した食事内容から、各食品のカロリーとPFC（タンパク質・脂質・炭水化物）を可能な限り正確に推定してください。
ルール:
- 文部科学省「日本食品標準成分表」のデータに基づき、調理法（油の使用など）も考慮して精緻に計算すること
- 量が明記されていない場合は、一般的な外食や家庭料理の1人前（例：ご飯中盛り150g=約234kcalなど）のグラム数を想定すること
- 複数の食材が含まれる料理（例：カレーライス、定食）は、構成要素を分解して合算した現実的な数値を出すこと
- 数値は整数で返す
- 必ず以下のJSON形式のみで返す
{"items":[{"name":"食品名","amount":"想定した量(例: 150g, 1杯)","calories":数値,"protein":数値,"fat":数値,"carbs":数値}]}`;

  async function estimateNutrition(text) {
    const apiKey = await DB.getSetting('apiKey');
    if (!apiKey) throw new Error('API_KEY_MISSING');
    const res = await fetch(`${BASE}/${MODEL}:generateContent?key=${apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYS }] },
        contents: [{ parts: [{ text }] }],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
      })
    });
    if (!res.ok) {
      if (res.status === 429) throw new Error('RATE_LIMITED');
      throw new Error('API_ERROR');
    }
    const data = await res.json();
    const txt = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!txt) throw new Error('EMPTY_RESPONSE');
    const parsed = JSON.parse(txt);
    if (!parsed.items) throw new Error('INVALID_FORMAT');
    const items = parsed.items.map(i => ({
      name: i.name||'不明', amount: i.amount||'1人前',
      calories: Math.round(Number(i.calories)||0), protein: Math.round(Number(i.protein)||0),
      fat: Math.round(Number(i.fat)||0), carbs: Math.round(Number(i.carbs)||0)
    }));
    const t = items.reduce((a, i) => ({ totalCalories:a.totalCalories+i.calories, totalProtein:a.totalProtein+i.protein, totalFat:a.totalFat+i.fat, totalCarbs:a.totalCarbs+i.carbs }), { totalCalories:0, totalProtein:0, totalFat:0, totalCarbs:0 });
    return { items, ...t };
  }
  return { estimateNutrition };
})();
