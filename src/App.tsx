import { useState } from "react";

// ★ Step2でコピーしたGASのURLをここに貼り付けてください ★
const GAS_URL = "https://script.google.com/macros/s/AKfycbwAh0LF4GpiSnURuFsVhxmseS6jjJfX4ADJAQ4uCib1UpdQwqIsbBKdVI-WgB7yyyz_8g/exec";

// ━━━ 店舗タイプの定義 ━━━
// ビーガン専門   : メニュー全品ビーガン
// フレキシタリアン-植物性推し : 全品プラントベースだが「非ビーガン」な客層をターゲット（ポップ・チェーン等）
// フレキシタリアン-選択制    : 肉・魚メニューもあるが、ビーガン/ベジオプションを明確に訴求

const STORES = [
  // ━━━ ビーガン専門 (9店) ━━━
  {
    id: 1, name: "AIN SOPH. ginza", brand: "AIN SOPH.",
    area: "銀座", type: "ビーガン専門", subtype: null,
    category: "レストラン・カフェ", station: "東銀座駅",
    scores: { location: 9, sns: 7, inbound: 9, menu: 8, experience: 8 },
    whyThisOne: "AIN SOPH.グループFC代表店。銀座立地×老舗ブランド力でインバウンド調査の基準点として最適。",
    hypothesis: "2009年創業。銀座という日本最高級エリアに立地し、インバウンド富裕層へのリーチが最大。フランチャイズ展開の先駆けとして、ブランド設計・メニュー標準化の成熟度も調査対象として価値が高い。",
    consolidated: "AIN SOPH. Journey 新宿三丁目と統合（同一FC・業態）",
    tags: ["インバウンド◎", "立地◎", "老舗FC"],
  },
  {
    id: 2, name: "T's たんたん 東京駅店", brand: null,
    area: "丸の内", type: "ビーガン専門", subtype: null,
    category: "ラーメン", station: "東京駅（エキナカ）",
    scores: { location: 10, sns: 6, inbound: 9, menu: 7, experience: 6 },
    whyThisOne: "日本最大の乗降客数×ビーガンラーメンという立地モデルの極致。駅ナカ型集客の検証に不可欠。",
    hypothesis: "東京駅エキナカという唯一無二の立地。SNS・体験より「流入型集客」で成立するビーガン業態として、UZU Tokyoと真逆のモデルを比較できる。",
    consolidated: null,
    tags: ["立地MAX", "インバウンド◎", "高回転"],
  },
  {
    id: 3, name: "Vegan Ramen UZU Tokyo", brand: "UZU",
    area: "原宿", type: "ビーガン専門", subtype: null,
    category: "ラーメン（体験型）", station: "原宿駅",
    scores: { location: 7, sns: 9, inbound: 8, menu: 8, experience: 9 },
    whyThisOne: "「体験×SNS×ビーガンラーメン」の代表格。T'sたんたんとの戦略対比で市場の幅を把握できる。",
    hypothesis: "チームラボ系施設内併設。ラーメン×アート体験×映えという設計で、インバウンド・SNS層双方に訴求。T'sとは同業態で真逆のアプローチ。比較対象として不可欠。",
    consolidated: null,
    tags: ["SNS◎", "体験型", "インバウンド"],
  },
  {
    id: 4, name: "Saido（菜道）", brand: null,
    area: "渋谷", type: "ビーガン専門", subtype: null,
    category: "コース料理（高級）", station: "渋谷駅",
    scores: { location: 7, sns: 8, inbound: 7, menu: 10, experience: 9 },
    whyThisOne: "ミシュラン掲載歴あり。「高単価×ビーガン」の上位市場が都内で成立するかを検証できる唯一の対象。",
    hypothesis: "高級フレンチの技法でビーガン料理を昇華。客単価1万円超でも成立する市場を体現。富裕層インバウンド需要とも合致しており、ビーガン市場の天井を測るベンチマーク。",
    consolidated: null,
    tags: ["メニューMAX", "高単価", "ミシュラン"],
  },
  {
    id: 5, name: "GOVINDA'S", brand: null,
    area: "代々木", type: "ビーガン専門", subtype: null,
    category: "ビュッフェ", station: "代々木駅",
    scores: { location: 6, sns: 4, inbound: 8, menu: 6, experience: 7 },
    whyThisOne: "SNS・立地が弱いのに外国人コミュニティで集客するモデル。宗教×食という独自軸を検証。",
    hypothesis: "ISKCON（クリシュナ意識国際協会）運営。SNSも立地も強くないにもかかわらず信仰コミュニティ経由で外国人が集まる。「コミュニティ型インバウンド」という他店にない集客モデル。",
    consolidated: null,
    tags: ["独自インバウンド", "コミュニティ型", "低SNS"],
  },
  {
    id: 6, name: "Bon Végane", brand: null,
    area: "中目黒", type: "ビーガン専門", subtype: null,
    category: "ベーカリー・カフェ", station: "中目黒駅",
    scores: { location: 8, sns: 9, inbound: 5, menu: 8, experience: 8 },
    whyThisOne: "国内SNS層×ビーガンベーカリーの成功モデル。インバウンドに頼らない集客軸として対比可能。",
    hypothesis: "中目黒の感度高い国内若年女性層を主要ターゲット。インバウンドよりInstagram起点の口コミで集客。「国内ライフスタイル型ビーガン」市場の象徴。",
    consolidated: null,
    tags: ["SNS◎", "立地良好", "国内特化"],
  },
  {
    id: 7, name: "根津の谷", brand: null,
    area: "根津", type: "ビーガン専門", subtype: null,
    category: "和食レストラン", station: "根津駅",
    scores: { location: 5, sns: 5, inbound: 8, menu: 8, experience: 8 },
    whyThisOne: "谷根千エリアの古民家×和食ビーガン。非都心型インバウンドモデルを検証できる数少ない店舗。",
    hypothesis: "古民家蔵を改装した純和食ビーガン。谷根千は外国人の「隠れた東京」として人気急上昇中。立地・SNSは弱いが日本文化体験目的の口コミ型インバウンドで集客する希少モデル。",
    consolidated: null,
    tags: ["和食×ビーガン", "インバウンド穴場", "文化体験"],
  },
  {
    id: 8, name: "SHIZEN（自然）", brand: null,
    area: "渋谷", type: "ビーガン専門", subtype: null,
    category: "ビーガン寿司・和食", station: "渋谷駅",
    scores: { location: 7, sns: 9, inbound: 9, menu: 9, experience: 9 },
    whyThisOne: "「和の業態×ビーガン×インバウンド」の三拍子を最高水準で体現。外国人フォロワーが多く国際的評価も高い。",
    hypothesis: "寿司×ビーガンという唯一無二の業態。海外での寿司人気とビーガントレンドの掛け合わせでインバウンド需要が突出して高い。SNS映えも強く、「日本らしさ×ビーガン」の最前線。",
    consolidated: null,
    tags: ["インバウンド◎", "SNS◎", "ビーガン寿司"],
  },
  {
    id: 9, name: "饗 くろ喜（ビーガンラーメン）", brand: null,
    area: "秋葉原", type: "ビーガン専門", subtype: null,
    category: "ラーメン（超高評価）", station: "秋葉原駅",
    scores: { location: 8, sns: 7, inbound: 8, menu: 10, experience: 8 },
    whyThisOne: "食べログTop100常連。「品質で勝負するビーガンラーメン」の最高峰として、メニュー軸の上限値を測る。",
    hypothesis: "超高評価ラーメン店がビーガン対応を展開。予約困難な希少性が逆に話題を呼ぶ。品質ファースト戦略でインバウンドからも注目。Saido同様に「品質が集客力になる」上位市場の証明として機能。",
    consolidated: null,
    tags: ["メニューMAX", "予約困難", "インバウンド注目"],
  },

  // ━━━ フレキシタリアン：全品植物性だが大衆・チェーン訴求型 (3店) ━━━
  {
    id: 10, name: "KOMEDA is □（コメダイズ）東銀座店", brand: "コメダ珈琲",
    area: "銀座", type: "フレキシタリアン", subtype: "植物性推し（チェーン型）",
    category: "カフェ・喫茶（プラントベース）", station: "東銀座駅",
    scores: { location: 9, sns: 8, inbound: 7, menu: 7, experience: 7 },
    whyThisOne: "コメダ珈琲の新業態。大手チェーンがプラントベースに踏み込んだ最注目事例。「敷居を下げる」フレキシタリアン戦略の王道。",
    hypothesis: "全メニュー植物性だがビーガン専門を名乗らず「地球とくつろぐ」という生活提案で訴求。シロノワール・ハンバーガーという馴染みの形でプラントベースを提供する「非ビーガン層の取り込み」モデル。大手チェーン参入の成功条件を調査する意義が高い。",
    consolidated: null,
    tags: ["大手チェーン参入", "立地◎", "非ビーガン層獲得"],
  },
  {
    id: 11, name: "2foods 渋谷ロフト店", brand: "2foods",
    area: "渋谷", type: "フレキシタリアン", subtype: "植物性推し（フードテック型）",
    category: "カフェ（プラントベースジャンクフード）", station: "渋谷駅",
    scores: { location: 9, sns: 9, inbound: 6, menu: 8, experience: 7 },
    whyThisOne: "フードテック×プラントベース×ジャンクフードという最先端モデル。SNS映えを最優先に設計された国内向け戦略の代表格。",
    hypothesis: "「ヘルシーなのにジャンク」というコンセプトで若年層を獲得。ドーナツ・プリン・カレーなど全品植物性で、ビーガンを意識させない見せ方が特徴。フードテック企業による研究開発ブランドとして、技術と集客の両面で調査価値が高い。",
    consolidated: "複数店舗あり（渋谷ロフト・六本木・銀座ロフト等）。渋谷ロフト店が最も集客力・立地ともに強い。",
    tags: ["SNS◎", "フードテック", "若者層"],
  },
  {
    id: 12, name: "PLANT BASED TOKYO 六本木店", brand: "PLANT BASED TOKYO",
    area: "六本木", type: "フレキシタリアン", subtype: "植物性推し（サステナブル体験型）",
    category: "レストラン・プラントミート専門", station: "六本木駅",
    scores: { location: 8, sns: 8, inbound: 7, menu: 8, experience: 9 },
    whyThisOne: "オランダ大手代替肉ブランドが運営。「食べて体験する」サステナブル型の新しいフレキシタリアン訴求モデル。",
    hypothesis: "フードロス削減・店内野菜栽培・フードシェアリングなど、食の体験自体がサステナブルな設計。全品プラントベースだが「肉の代替」を前面に出す逆説的アプローチで肉食者をターゲットにしている。六本木という立地で富裕層・外国人ビジネスパーソンに訴求。",
    consolidated: "池袋店と六本木店あり。インバウンド・ビジネス層観点で六本木店が優先。",
    tags: ["サステナブル体験", "インバウンド", "代替肉特化"],
  },

  // ━━━ フレキシタリアン：肉魚メニューもあり・植物性を明確に訴求 (6店) ━━━
  {
    id: 13, name: "Florilège（フロリレージュ）", brand: null,
    area: "麻布台", type: "フレキシタリアン", subtype: "肉魚もあり（ハイエンド）",
    category: "フレンチ（ミシュラン2つ星）", station: "神谷町駅",
    scores: { location: 8, sns: 8, inbound: 9, menu: 10, experience: 10 },
    whyThisOne: "ミシュラン2つ星＋グリーンスター。「主菜を野菜で選べる」という選択制。最高峰の料理で植物性を推す、フレキシタリアン市場の到達点。",
    hypothesis: "麻布台ヒルズ移転で更に注目が集まる。肉・魚料理もあるが植物由来食材を積極採用し「野菜料理を主菜に選べる」形式を導入。フレキシタリアンの高級市場が確かに存在することを体現。インバウンド富裕層の利用率も高く、調査対象として最高位の参照点。",
    consolidated: null,
    tags: ["ミシュラン2★", "グリーンスター", "インバウンド富裕層"],
  },
  {
    id: 14, name: "BROWN RICE by Neal's Yard", brand: "Neal's Yard",
    area: "表参道", type: "フレキシタリアン", subtype: "肉魚もあり（オーガニック推し）",
    category: "オーガニックレストラン", station: "表参道駅",
    scores: { location: 9, sns: 7, inbound: 7, menu: 9, experience: 8 },
    whyThisOne: "英国発ブランドによる表参道のオーガニック×フレキシタリアン。最も成熟したブランド体験を持つ店として調査の基準点。",
    hypothesis: "Neal's Yardの世界観でオーガニック・植物性を訴求しつつ肉魚料理もラインナップ。フレキシタリアン層の「選べる安心感」を設計済み。立地・ブランド・メニュー品質の三拍子で国内富裕層・オーガニック志向層を確実に掴んでいる。",
    consolidated: null,
    tags: ["立地◎", "海外ブランド", "オーガニック"],
  },
  {
    id: 15, name: "Organic Table by LAPAZ", brand: "LAPAZ",
    area: "代官山", type: "フレキシタリアン", subtype: "肉魚もあり（ライフスタイル型）",
    category: "カフェ・レストラン", station: "代官山駅",
    scores: { location: 8, sns: 8, inbound: 5, menu: 8, experience: 8 },
    whyThisOne: "代官山蔦屋書店周辺の感度高いエリアで「ライフスタイル統合型フレキシタリアン」を体現。",
    hypothesis: "植物性推しを前面に出しつつ肉・魚料理も選べる。代官山という立地がライフスタイル意識の高い国内女性層を自然に呼び込む。蔦屋書店との相乗効果でブランド想起が起きやすい点が独自の強み。",
    consolidated: null,
    tags: ["立地良好", "SNS良好", "ライフスタイル型"],
  },
  {
    id: 16, name: "Little Bird Nation", brand: null,
    area: "代々木上原", type: "フレキシタリアン", subtype: "肉魚もあり（ハイエンド国内向け）",
    category: "レストラン（完全予約制）", station: "代々木上原駅",
    scores: { location: 7, sns: 8, inbound: 4, menu: 8, experience: 9 },
    whyThisOne: "「完全予約制×フレキシタリアン×国内ハイエンド」の成立可能性を検証する対象。インバウンドなしで成立するモデル。",
    hypothesis: "植物性を前面に出しつつ肉も提供する「選べるフレキシタリアン」業態。代々木上原の意識高い層に特化し予約必須。インバウンドにほぼ依存せず国内プレミアム客だけで成立する点が、他フレキシタリアン店との大きな差。",
    consolidated: null,
    tags: ["完全予約制", "国内ハイエンド", "体験◎"],
  },
  {
    id: 17, name: "醍醐（Daigo）", brand: null,
    area: "虎ノ門", type: "フレキシタリアン", subtype: "肉魚もあり（精進料理×現代）",
    category: "精進料理（ミシュラン掲載）", station: "神谷町駅",
    scores: { location: 7, sns: 6, inbound: 9, menu: 9, experience: 9 },
    whyThisOne: "精進料理というビーガンより古く深い「日本的植物性食文化」でインバウンドを引き付ける。和の視点からフレキシタリアン市場を照らせる唯一の対象。",
    hypothesis: "鰹出汁使用のためビーガン厳密には非該当だが、ほぼ植物性。ミシュラン掲載で外国人富裕層の認知度が高く、日本文化体験の一環として人気。「精進=日本のフレキシタリアン文化」という切り口で市場を広げる可能性を検証。",
    consolidated: null,
    tags: ["精進料理", "インバウンド◎", "ミシュラン"],
  },
  {
    id: 18, name: "ALCHEMY（アルケミー）麻布台ヒルズ店", brand: "ALCHEMY",
    area: "麻布台", type: "フレキシタリアン", subtype: "植物性推し（グローバルブランド）",
    category: "プラントベース・カフェ＆レストラン", station: "神谷町駅",
    scores: { location: 8, sns: 9, inbound: 9, menu: 8, experience: 9 },
    whyThisOne: "バリ発のプラントベースブランドが麻布台ヒルズに出店。グローバルブランドの日本上陸モデルとして、インバウンドとSNS双方で最高クラスの訴求力を持つ。",
    hypothesis: "バリ島ウブド発祥で世界的に有名なプラントベースブランド。麻布台ヒルズというインバウンド集積スポットに出店し、テラス席・サラダバー・量り売りなど体験設計も強い。全品プラントベースだがビーガン専門を超えたグローバルウェルネスブランドとして、外国人リピーターが多い。",
    consolidated: null,
    tags: ["グローバルブランド", "インバウンド◎", "SNS◎"],
  },
  {
    id: 19, name: "Nicome（二個目）下北沢店", brand: "Nicome",
    area: "下北沢", type: "ビーガン専門", subtype: null,
    category: "ベーカリー", station: "下北沢駅",
    scores: { location: 7, sns: 9, inbound: 3, menu: 8, experience: 7 },
    whyThisOne: "国内トレンド最前線の若者層に刺さるビーガンベーカリー。インバウンドゼロでも成立する純国内SNSモデル。",
    hypothesis: "下北沢という若者・サブカルの聖地に立地。SNS映え度は高く国内若年女性層のビーガン入口として機能。インバウンドにほぼ依存せず、「国内トレンド感度」指標として価値が高い。",
    consolidated: null,
    tags: ["SNS◎", "若者層", "国内特化"],
  },
  {
    id: 20, name: "菜とplay（なとぷれい）", brand: null,
    area: "吉祥寺", type: "フレキシタリアン", subtype: "肉魚もあり（地域密着）",
    category: "レストラン・デリ", station: "吉祥寺駅",
    scores: { location: 7, sns: 5, inbound: 2, menu: 7, experience: 7 },
    whyThisOne: "ファミリー層が多い郊外で地元密着型フレキシタリアンを展開。都心型との対比で「日常食としての植物性」需要を測る。",
    hypothesis: "植物性を推しつつ肉・魚メニューも提供するバランス型。吉祥寺エリアの子育て世代・地元リピーターを主要顧客に。SNS・インバウンドは弱いが継続的な地域需要がある「日常使い型フレキシタリアン」の持続可能性を検証。",
    consolidated: null,
    tags: ["地元密着", "リピーター型", "郊外モデル"],
  },
];

const TYPE_META = {
  "ビーガン専門":                     { color: "#4ade80", bg: "rgba(74,222,128,0.12)",  icon: "🌿", short: "ビーガン" },
  "フレキシタリアン":                 { color: "#fbbf24", bg: "rgba(251,191,36,0.12)",  icon: "🥦", short: "フレキシ" },
};

const SUBTYPE_BADGE = {
  "植物性推し（チェーン型）":       { color: "#a78bfa", label: "チェーン型" },
  "植物性推し（フードテック型）":   { color: "#a78bfa", label: "フードテック" },
  "植物性推し（サステナブル体験型）":{ color: "#34d399", label: "サステナブル体験" },
  "植物性推し（グローバルブランド）":{ color: "#38bdf8", label: "グローバルブランド" },
  "肉魚もあり（ハイエンド）":       { color: "#fb923c", label: "肉魚あり／高級" },
  "肉魚もあり（オーガニック推し）": { color: "#86efac", label: "肉魚あり／オーガニック" },
  "肉魚もあり（ライフスタイル型）": { color: "#fde68a", label: "肉魚あり／ライフスタイル" },
  "肉魚もあり（ハイエンド国内向け）":{ color: "#f9a8d4", label: "肉魚あり／国内ハイエンド" },
  "肉魚もあり（精進料理×現代）":   { color: "#c4b5fd", label: "精進料理" },
  "肉魚もあり（地域密着）":         { color: "#6ee7b7", label: "肉魚あり／地域密着" },
};

const CATEGORIES = [
  { id: "inbound", label: "インバウンド対応", icon: "✈️", color: "#2563eb", scoreKey: "inbound", items: [
    { key: "multilingual_menu", label: "多言語メニュー（英語・中国語等）" },
    { key: "english_staff", label: "英語対応スタッフ" },
    { key: "foreign_review_ratio", label: "外国語口コミの多さ", type: "select", options: ["多い（半数以上）", "やや多い", "少ない"] },
    { key: "halal_kosher", label: "ハラール・コーシャ対応" },
    { key: "tourist_area", label: "観光スポット隣接" },
    { key: "cashless", label: "クレジット・海外カード対応" },
  ]},
  { id: "location", label: "立地・アクセス", icon: "📍", color: "#16a34a", scoreKey: "location", items: [
    { key: "walk_from_station", label: "最寄り駅からの徒歩分数", type: "select", options: ["1分以内", "2〜3分", "4〜5分", "6〜10分", "10分以上"] },
    { key: "visibility", label: "視認性（看板・外観の見えやすさ）", type: "select", options: ["非常に高い", "高い", "普通", "低い"] },
    { key: "foot_traffic", label: "周辺人通りの多さ", type: "select", options: ["非常に多い", "多い", "普通", "少ない"] },
    { key: "parking", label: "駐車場・駐輪場あり" },
    { key: "ease_of_find", label: "初見でも迷わず来られる" },
    { key: "complex_facility", label: "複合施設・商業施設内" },
  ]},
  { id: "sns", label: "SNS・集客力", icon: "📱", color: "#9333ea", scoreKey: "sns", items: [
    { key: "instagram_presence", label: "Instagram公式アカウントあり" },
    { key: "instagram_followers", label: "Instagramフォロワー数", type: "select", options: ["1万以上", "5千〜1万", "1千〜5千", "1千未満", "不明"] },
    { key: "photo_worthy", label: "料理・内装がSNS映えする", type: "select", options: ["非常に高い", "高い", "普通", "低い"] },
    { key: "hashtagging", label: "公式ハッシュタグの活用" },
    { key: "ugc_quality", label: "UGC（ユーザー投稿）の質・量", type: "select", options: ["多くて質が高い", "多いが質はまちまち", "少ない"] },
    { key: "google_rating", label: "Googleマップ評価", type: "select", options: ["4.5以上", "4.0〜4.4", "3.5〜3.9", "3.5未満", "未確認"] },
  ]},
  { id: "menu", label: "メニュー・品質", icon: "🥗", color: "#ea580c", scoreKey: "menu", items: [
    { key: "vegan_certified", label: "ビーガン認証あり" },
    { key: "flexitarian_options", label: "フレキシタリアン向け選択肢が明確" },
    { key: "meat_fish_available", label: "肉・魚メニューも並列提供（フレキシ型）" },
    { key: "seasonal_menu", label: "季節メニュー展開" },
    { key: "price_range", label: "価格帯", type: "select", options: ["〜1,000円", "1,000〜2,000円", "2,000〜3,000円", "3,000〜5,000円", "5,000円以上"] },
    { key: "taste_satisfaction", label: "味の満足度（実食）", type: "select", options: ["非常に高い", "高い", "普通", "低い"] },
  ]},
  { id: "experience", label: "顧客体験・空間", icon: "✨", color: "#0891b2", scoreKey: "experience", items: [
    { key: "interior_quality", label: "内装・雰囲気の質", type: "select", options: ["非常に高い", "高い", "普通", "低い"] },
    { key: "service_quality", label: "接客の質", type: "select", options: ["非常に高い", "高い", "普通", "低い"] },
    { key: "wait_time", label: "待ち時間", type: "select", options: ["ほぼなし", "〜15分", "15〜30分", "30分以上"] },
    { key: "reservation_needed", label: "予約推奨・必須" },
    { key: "takeout_available", label: "テイクアウト対応" },
    { key: "repeat_intent", label: "リピート意向（調査員の主観）", type: "select", options: ["非常に高い", "高い", "普通", "低い"] },
  ]},
];

const SCORE_META = {
  location:   { label: "立地",         icon: "📍", color: "#16a34a" },
  sns:        { label: "SNS",           icon: "📱", color: "#9333ea" },
  inbound:    { label: "インバウンド", icon: "✈️", color: "#2563eb" },
  menu:       { label: "メニュー",     icon: "🥗", color: "#ea580c" },
  experience: { label: "体験",         icon: "✨", color: "#0891b2" },
};

function ScoreBar({ value, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ flex: 1, height: 5, background: "#2a2a32", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: (value / 10 * 100) + "%", height: "100%", background: color, borderRadius: 3, transition: "width 0.5s" }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color, minWidth: 24, textAlign: "right" }}>{value}</span>
    </div>
  );
}

function RadarChart({ scores, size = 90 }) {
  const keys = Object.keys(SCORE_META);
  const n = keys.length;
  const cx = size / 2, cy = size / 2, r = size * 0.38;
  const pts = keys.map((k, i) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    const v = (scores[k] || 0) / 10;
    return { x: cx + Math.cos(angle) * r * v, y: cy + Math.sin(angle) * r * v };
  });
  const gridPts = keys.map((_, i) => {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25,0.5,0.75,1].map(s => (
        <polygon key={s} points={gridPts.map(p=>`${cx+(p.x-cx)*s},${cy+(p.y-cy)*s}`).join(" ")} fill="none" stroke="#2a2a32" strokeWidth="0.8" />
      ))}
      {gridPts.map((p,i) => <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#2a2a32" strokeWidth="0.8" />)}
      <polygon points={pts.map(p=>`${p.x},${p.y}`).join(" ")} fill="rgba(74,222,128,0.18)" stroke="#4ade80" strokeWidth="1.5" />
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState("list");
  const [selectedStore, setSelectedStore] = useState(null);
  const [activeCategory, setActiveCategory] = useState("inbound");
  const [surveyData, setSurveyData] = useState({});
  const [savedReports, setSavedReports] = useState({});
  const [filterType, setFilterType] = useState("all");
  const [filterSubtype, setFilterSubtype] = useState("all");
  const [sortKey, setSortKey] = useState("id");
  const [storeNotes, setStoreNotes] = useState({});
  const [openHyp, setOpenHyp] = useState({});
  const [toast, setToast] = useState(null);
  const [staffName, setStaffName] = useState("");

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 2200); };

  const openSurvey = store => {
    setSelectedStore(store);
    setSurveyData(savedReports[store.id]?.data || {});
    setActiveCategory("inbound");
    setView("survey");
  };

  const handleCheck = (key, val) => setSurveyData(p => ({ ...p, [key]: val }));
  const handleSave = async () => {
    const payload = {
      savedAt: new Date().toLocaleString("ja-JP"),
      staffName: staffName || "未入力",
      store: selectedStore,
      data: surveyData,
      note: storeNotes[selectedStore.id] || "",
    };
    // Googleスプレッドシートへ送信
    try {
      await fetch(GAS_URL, {
        method: "POST",
        mode: "no-cors", // CORSエラー回避（GASは正常受信できます）
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch(e) {
      // no-corsモードでは常にエラーになるため無視
    }
    // アプリ内にも保存
    setSavedReports(p => ({
      ...p,
      [selectedStore.id]: { ...payload }
    }));
    showToast("保存＆スプレッドシートに送信しました ✓");
  };

  const totalItems = CATEGORIES.reduce((a, c) => a + c.items.length, 0);
  const doneCount = id => Object.keys(savedReports[id]?.data || {}).length;

  const filtered = STORES
    .filter(s => {
      if (filterType === "vegan" && s.type !== "ビーガン専門") return false;
      if (filterType === "flexi" && s.type !== "フレキシタリアン") return false;
      if (filterSubtype === "plant" && s.subtype && !s.subtype.startsWith("植物性推し")) return false;
      if (filterSubtype === "mixed" && s.subtype && !s.subtype.startsWith("肉魚もあり")) return false;
      return true;
    })
    .sort((a, b) => sortKey === "id" ? a.id - b.id : (b.scores[sortKey] || 0) - (a.scores[sortKey] || 0));

  const veganCount = STORES.filter(s => s.type === "ビーガン専門").length;
  const flexiCount = STORES.filter(s => s.type === "フレキシタリアン").length;

  return (
    <div style={{ fontFamily: "'Noto Sans JP','Hiragino Kaku Gothic ProN',sans-serif", minHeight: "100vh", background: "#0f0f11", color: "#e8e4dc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&family=DM+Serif+Display:ital@0;1&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#1a1a1f}::-webkit-scrollbar-thumb{background:#3a3a42;border-radius:2px}
        .card{transition:all .2s;cursor:pointer}
        .card:hover{transform:translateY(-1px);box-shadow:0 4px 24px rgba(74,222,128,.08)}
        .btn{cursor:pointer;border:none;transition:all .15s}.btn:hover{opacity:.85}
        .check-item{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:8px;cursor:pointer;transition:background .15s}
        .check-item:hover{background:rgba(255,255,255,.04)}
        input[type=checkbox]{accent-color:#4ade80;width:16px;height:16px}
        select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%23aaa' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:30px}
        .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#4ade80;color:#0f0f11;padding:10px 24px;border-radius:20px;font-weight:700;font-size:14px;z-index:999;animation:fadeup .3s}
        @keyframes fadeup{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
        .pbar{height:3px;background:#2a2a32;border-radius:2px;overflow:hidden}
        .pfill{height:100%;background:linear-gradient(90deg,#4ade80,#22d3ee);border-radius:2px;transition:width .4s}
        .section-label{font-size:11px;letter-spacing:.15em;text-transform:uppercase;font-weight:700;color:#6b7280;margin-bottom:10px;padding-top:4px}
      `}</style>

      {/* Header */}
      <div style={{ background:"#13131a", borderBottom:"1px solid #2a2a32", padding:"16px 24px", position:"sticky", top:0, zIndex:100, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontSize:11, letterSpacing:".2em", color:"#4ade80", textTransform:"uppercase", fontWeight:500 }}>Market Research</div>
          <div style={{ fontSize:20, fontFamily:"'DM Serif Display',serif" }}>Vegan & Flexitarian 店舗調査</div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <span style={{ fontSize:12, color:"#6b7280" }}>🌿 {veganCount}店&nbsp;&nbsp;🥦 {flexiCount}店</span>
          {[["list","📋 一覧"],["results",`📊 結果(${Object.keys(savedReports).length})`]].map(([v,l]) => (
            <button key={v} className="btn" onClick={()=>setView(v)} style={{ padding:"8px 16px", borderRadius:8, fontSize:13, fontWeight:600, background:view===v?"#4ade80":"#1e1e26", color:view===v?"#0f0f11":"#9ca3af" }}>{l}</button>
          ))}
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}

      {/* ━━━ LIST ━━━ */}
      {view === "list" && (
        <div style={{ maxWidth:980, margin:"0 auto", padding:"24px 16px" }}>
          {/* Filters */}
          <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap", alignItems:"center" }}>
            <span style={{ fontSize:12, color:"#6b7280" }}>タイプ：</span>
            {[["all","すべて"],["vegan","🌿 ビーガン専門"],["flexi","🥦 フレキシタリアン"]].map(([v,l]) => (
              <button key={v} className="btn" onClick={()=>{setFilterType(v);setFilterSubtype("all")}} style={{ padding:"5px 12px", borderRadius:20, fontSize:12, background:filterType===v?"#4ade80":"#1e1e26", color:filterType===v?"#0f0f11":"#9ca3af", border:"1px solid "+(filterType===v?"#4ade80":"#2a2a32") }}>{l}</button>
            ))}
            {filterType === "flexi" && <>
              <span style={{ fontSize:12, color:"#6b7280", marginLeft:4 }}>›</span>
              {[["all","全部"],["plant","植物性推し"],["mixed","肉魚もあり"]].map(([v,l]) => (
                <button key={v} className="btn" onClick={()=>setFilterSubtype(v)} style={{ padding:"5px 12px", borderRadius:20, fontSize:12, background:filterSubtype===v?"#fbbf24":"#1e1e26", color:filterSubtype===v?"#0f0f11":"#9ca3af", border:"1px solid "+(filterSubtype===v?"#fbbf24":"#2a2a32") }}>{l}</button>
              ))}
            </>}
            <span style={{ marginLeft:"auto", fontSize:12, color:"#6b7280" }}>ソート：</span>
            <select value={sortKey} onChange={e=>setSortKey(e.target.value)} style={{ padding:"5px 28px 5px 10px", borderRadius:20, fontSize:12, background:"#1e1e26", color:"#e8e4dc", border:"1px solid #2a2a32" }}>
              <option value="id">デフォルト</option>
              {Object.entries(SCORE_META).map(([k,m]) => <option key={k} value={k}>{m.icon} {m.label}スコア順</option>)}
            </select>
            <span style={{ fontSize:12, color:"#6b7280" }}>{filtered.length}店舗</span>
          </div>

          {/* ビーガン専門セクション */}
          {(filterType === "all" || filterType === "vegan") && (
            <>
              <div className="section-label">🌿 ビーガン専門（{filtered.filter(s=>s.type==="ビーガン専門").length}店）</div>
              <div style={{ display:"grid", gap:12, marginBottom:28 }}>
                {filtered.filter(s=>s.type==="ビーガン専門").map(store => <StoreCard key={store.id} store={store} doneCount={doneCount} totalItems={totalItems} openSurvey={openSurvey} openHyp={openHyp} setOpenHyp={setOpenHyp} savedReports={savedReports} />)}
              </div>
            </>
          )}

          {/* フレキシタリアンセクション */}
          {(filterType === "all" || filterType === "flexi") && (
            <>
              <div className="section-label">🥦 フレキシタリアン（{filtered.filter(s=>s.type==="フレキシタリアン").length}店）</div>

              {/* サブセクション：植物性推し */}
              {filterSubtype !== "mixed" && filtered.filter(s=>s.type==="フレキシタリアン" && s.subtype?.startsWith("植物性推し")).length > 0 && (
                <>
                  <div style={{ fontSize:11, color:"#a78bfa", fontWeight:700, marginBottom:8, paddingLeft:2 }}>▸ 全品植物性だが非ビーガン層にも訴求するタイプ</div>
                  <div style={{ display:"grid", gap:12, marginBottom:20 }}>
                    {filtered.filter(s=>s.type==="フレキシタリアン"&&s.subtype?.startsWith("植物性推し")).map(store => <StoreCard key={store.id} store={store} doneCount={doneCount} totalItems={totalItems} openSurvey={openSurvey} openHyp={openHyp} setOpenHyp={setOpenHyp} savedReports={savedReports} />)}
                  </div>
                </>
              )}

              {/* サブセクション：肉魚もあり */}
              {filterSubtype !== "plant" && filtered.filter(s=>s.type==="フレキシタリアン" && s.subtype?.startsWith("肉魚もあり")).length > 0 && (
                <>
                  <div style={{ fontSize:11, color:"#fb923c", fontWeight:700, marginBottom:8, paddingLeft:2 }}>▸ 肉・魚メニューもあり、植物性を明確に訴求するタイプ</div>
                  <div style={{ display:"grid", gap:12, marginBottom:20 }}>
                    {filtered.filter(s=>s.type==="フレキシタリアン"&&s.subtype?.startsWith("肉魚もあり")).map(store => <StoreCard key={store.id} store={store} doneCount={doneCount} totalItems={totalItems} openSurvey={openSurvey} openHyp={openHyp} setOpenHyp={setOpenHyp} savedReports={savedReports} />)}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ━━━ SURVEY ━━━ */}
      {view === "survey" && selectedStore && (
        <div style={{ maxWidth:780, margin:"0 auto", padding:"24px 16px" }}>
          <button className="btn" onClick={()=>setView("list")} style={{ fontSize:12, color:"#6b7280", background:"none", marginBottom:14, padding:0 }}>← 店舗一覧に戻る</button>

          {/* 👤 調査員名入力 */}
          <div style={{ background:"#13131a", borderRadius:12, padding:"14px 20px", marginBottom:16, border:"1px solid #2a2a32", display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:14, color:"#9ca3af", whiteSpace:"nowrap", fontWeight:600 }}>👤 調査員名</span>
            <input
              value={staffName}
              onChange={e => setStaffName(e.target.value)}
              placeholder="例：田中（スプレッドシートに記録されます）"
              style={{ flex:1, padding:"8px 12px", borderRadius:8, background:"#0f0f11", border:"1px solid #2a2a32", color:"#e8e4dc", fontSize:14, outline:"none", fontFamily:"inherit" }}
            />
          </div>
          <div style={{ background:"#13131a", borderRadius:14, padding:"20px 24px", marginBottom:20, border:"1px solid #2a2a32" }}>
            <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
              <RadarChart scores={selectedStore.scores} size={90} />
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                  <span style={{ fontSize:21, fontWeight:700, fontFamily:"'DM Serif Display',serif" }}>{selectedStore.name}</span>
                  <TypeBadge store={selectedStore} />
                </div>
                <div style={{ fontSize:12, color:"#6b7280", marginBottom:12 }}>{selectedStore.station} ・ {selectedStore.category}</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"6px 12px" }}>
                  {Object.entries(SCORE_META).map(([k,m]) => (
                    <div key={k}><div style={{ fontSize:10, color:"#6b7280", marginBottom:2 }}>{m.icon} {m.label}</div><ScoreBar value={selectedStore.scores[k]} color={m.color} /></div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ marginTop:14, padding:"12px 14px", background:"rgba(74,222,128,.05)", border:"1px solid rgba(74,222,128,.12)", borderRadius:10, fontSize:13, color:"#9ca3af", lineHeight:1.7 }}>
              🎯 <strong style={{ color:"#4ade80" }}>調査仮説：</strong>{selectedStore.whyThisOne}
            </div>
          </div>

          <div style={{ display:"flex", gap:8, overflowX:"auto", marginBottom:20, flexWrap:"wrap" }}>
            {CATEGORIES.map(cat => (
              <button key={cat.id} className="btn" onClick={()=>setActiveCategory(cat.id)} style={{ padding:"8px 14px", borderRadius:20, fontSize:13, fontWeight:600, background:activeCategory===cat.id?cat.color:"#1e1e26", color:activeCategory===cat.id?"#fff":"#9ca3af", whiteSpace:"nowrap", display:"flex", alignItems:"center", gap:6 }}>
                {cat.icon} {cat.label}
                <span style={{ fontSize:11, padding:"1px 6px", borderRadius:8, background:"rgba(0,0,0,.25)", fontWeight:700 }}>{selectedStore.scores[cat.scoreKey]}</span>
              </button>
            ))}
          </div>

          {CATEGORIES.filter(c=>c.id===activeCategory).map(cat => (
            <div key={cat.id} style={{ background:"#13131a", borderRadius:14, border:"1px solid #2a2a32", overflow:"hidden", marginBottom:20 }}>
              <div style={{ padding:"14px 20px", borderBottom:"1px solid #1e1e26", background:cat.color+"18", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ fontSize:16, fontWeight:700, color:cat.color }}>{cat.icon} {cat.label}</span>
                <span style={{ fontSize:12, color:cat.color, fontWeight:700 }}>仮説スコア: {selectedStore.scores[cat.scoreKey]}/10</span>
              </div>
              <div style={{ padding:"12px 8px" }}>
                {cat.items.map(item => (
                  <div key={item.key}>
                    {!item.type && (
                      <label className="check-item">
                        <input type="checkbox" checked={!!surveyData[item.key]} onChange={e=>handleCheck(item.key,e.target.checked)} />
                        <span style={{ fontSize:14, color:surveyData[item.key]?"#e8e4dc":"#9ca3af" }}>{item.label}</span>
                        {surveyData[item.key] && <span style={{ marginLeft:"auto", color:"#4ade80", fontSize:12 }}>✓</span>}
                      </label>
                    )}
                    {item.type==="select" && (
                      <div className="check-item" style={{ justifyContent:"space-between" }}>
                        <span style={{ fontSize:14, color:"#9ca3af" }}>{item.label}</span>
                        <select value={surveyData[item.key]||""} onChange={e=>handleCheck(item.key,e.target.value)} style={{ padding:"6px 28px 6px 10px", borderRadius:8, fontSize:13, background:"#0f0f11", color:"#e8e4dc", border:"1px solid #2a2a32", minWidth:160 }}>
                          <option value="">選択</option>
                          {item.options.map(o=><option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{ background:"#13131a", borderRadius:14, padding:"16px 20px", border:"1px solid #2a2a32", marginBottom:20 }}>
            <div style={{ fontSize:14, fontWeight:700, marginBottom:10, color:"#9ca3af" }}>📝 フリーメモ・仮説との差分</div>
            <textarea value={storeNotes[selectedStore.id]||""} onChange={e=>setStoreNotes(p=>({...p,[selectedStore.id]:e.target.value}))} placeholder="仮説との差分、気づき、競合比較など..." style={{ width:"100%", minHeight:100, background:"#0f0f11", border:"1px solid #2a2a32", borderRadius:8, padding:12, color:"#e8e4dc", fontSize:14, resize:"vertical", outline:"none", fontFamily:"inherit" }} />
          </div>
          <button className="btn" onClick={handleSave} style={{ width:"100%", padding:"14px", borderRadius:12, background:"#4ade80", color:"#0f0f11", fontSize:16, fontWeight:700 }}>💾 この店舗の調査を保存する</button>
        </div>
      )}

      {/* ━━━ RESULTS ━━━ */}
      {view === "results" && (
        <div style={{ maxWidth:980, margin:"0 auto", padding:"24px 16px" }}>
          {Object.keys(savedReports).length === 0 ? (
            <div style={{ textAlign:"center", padding:"80px 20px", color:"#6b7280" }}>
              <div style={{ fontSize:48, marginBottom:16 }}>📋</div>
              <div style={{ fontSize:18, fontWeight:600 }}>まだ調査データがありません</div>
            </div>
          ) : <>
            <div style={{ fontSize:22, fontWeight:700, fontFamily:"'DM Serif Display',serif", marginBottom:24 }}>調査結果サマリー（{Object.keys(savedReports).length}店舗）</div>
            {CATEGORIES.map(cat => {
              const rows = Object.values(savedReports).filter(r=>cat.items.some(i=>r.data[i.key]));
              if (!rows.length) return null;
              return (
                <div key={cat.id} style={{ background:"#13131a", borderRadius:14, border:"1px solid #2a2a32", marginBottom:16, overflow:"hidden" }}>
                  <div style={{ padding:"14px 20px", background:cat.color+"18", borderBottom:"1px solid #1e1e26" }}>
                    <span style={{ fontSize:16, fontWeight:700, color:cat.color }}>{cat.icon} {cat.label}</span>
                  </div>
                  <div style={{ overflowX:"auto", padding:"16px 20px" }}>
                    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                      <thead><tr>
                        <th style={{ textAlign:"left", padding:"6px 10px", color:"#6b7280", fontWeight:600, minWidth:160 }}>設問</th>
                        {rows.map(r=>(
                          <th key={r.store.id} style={{ textAlign:"center", padding:"6px 10px", color:"#9ca3af", fontWeight:600, minWidth:110, fontSize:12 }}>
                            {r.store.name.length>10?r.store.name.slice(0,10)+"…":r.store.name}
                            <div style={{ color:cat.color, fontWeight:700, fontSize:11 }}>仮説{r.store.scores[cat.scoreKey]}</div>
                          </th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {cat.items.map(item=>(
                          <tr key={item.key} style={{ borderTop:"1px solid #1e1e26" }}>
                            <td style={{ padding:"8px 10px", color:"#9ca3af" }}>{item.label}</td>
                            {rows.map(r=>(
                              <td key={r.store.id} style={{ padding:"8px 10px", textAlign:"center" }}>
                                {!item.type?r.data[item.key]?<span style={{color:"#4ade80"}}>✓</span>:<span style={{color:"#3a3a42"}}>–</span>
                                  :<span style={{fontSize:12,color:r.data[item.key]?"#e8e4dc":"#3a3a42"}}>{r.data[item.key]||"–"}</span>}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </>}
        </div>
      )}
    </div>
  );
}

function TypeBadge({ store }) {
  const tm = TYPE_META[store.type];
  const sm = store.subtype ? SUBTYPE_BADGE[store.subtype] : null;
  return (
    <div style={{ display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
      <span style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background:tm.bg, color:tm.color, fontWeight:700 }}>{tm.icon} {tm.short}</span>
      {sm && <span style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background:"rgba(255,255,255,0.06)", color:sm.color, fontWeight:600, border:`1px solid ${sm.color}40` }}>{sm.label}</span>}
    </div>
  );
}

function StoreCard({ store, doneCount, totalItems, openSurvey, openHyp, setOpenHyp, savedReports }) {
  const done = doneCount(store.id);
  const pct = Math.round(done / totalItems * 100);
  const isOpen = openHyp[store.id];
  const topEntry = Object.entries(store.scores).reduce((mx,e)=>e[1]>mx[1]?e:mx, Object.entries(store.scores)[0]);
  const topMeta = SCORE_META[topEntry[0]];

  return (
    <div style={{ background:"#13131a", borderRadius:14, border:"1px solid #2a2a32", overflow:"hidden" }}>
      <div className="card" onClick={()=>openSurvey(store)} style={{ padding:"16px 20px", display:"flex", gap:14, alignItems:"flex-start", border:"none", borderRadius:0 }}>
        <div style={{ flexShrink:0 }}><RadarChart scores={store.scores} size={78} /></div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center", marginBottom:4 }}>
            <span style={{ fontSize:15, fontWeight:700 }}>{store.name}</span>
            <TypeBadge store={store} />
            {store.consolidated && <span style={{ fontSize:10, padding:"2px 7px", background:"rgba(251,191,36,.1)", color:"#fbbf24", borderRadius:6, border:"1px solid rgba(251,191,36,.2)" }}>統合済</span>}
          </div>
          <div style={{ fontSize:12, color:"#6b7280", marginBottom:10 }}>📍 {store.area} / {store.station} ・ {store.category}</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"5px 10px" }}>
            {Object.entries(SCORE_META).map(([k,m])=>(
              <div key={k}><div style={{ fontSize:10, color:"#6b7280", marginBottom:2 }}>{m.icon} {m.label}</div><ScoreBar value={store.scores[k]||0} color={m.color} /></div>
            ))}
          </div>
          <div style={{ marginTop:10, display:"flex", gap:7, flexWrap:"wrap", alignItems:"center" }}>
            <span style={{ fontSize:11, padding:"3px 10px", borderRadius:10, background:`${topMeta.color}1a`, color:topMeta.color, fontWeight:700, border:`1px solid ${topMeta.color}40` }}>
              {topMeta.icon} 強み: {topMeta.label} {topEntry[1]}/10
            </span>
            {store.tags.map(t=><span key={t} style={{ fontSize:11, padding:"2px 7px", background:"#1a1a22", color:"#9ca3af", borderRadius:6, border:"1px solid #2a2a32" }}>{t}</span>)}
            {done>0 && <span style={{ marginLeft:"auto", fontSize:11, color:"#4ade80" }}>✓ {pct}% 調査済</span>}
          </div>
        </div>
        <div style={{ flexShrink:0, fontSize:12, color:"#4ade80", fontWeight:600, whiteSpace:"nowrap" }}>調査開始 →</div>
      </div>
      <div style={{ borderTop:"1px solid #1e1e26" }}>
        <button className="btn" onClick={()=>setOpenHyp(p=>({...p,[store.id]:!p[store.id]}))} style={{ width:"100%", padding:"9px 20px", background:"none", color:"#6b7280", fontSize:12, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span>💡 <strong style={{ color:"#9ca3af" }}>調査仮説・選んだ理由</strong></span>
          <span style={{ fontSize:16, transform:isOpen?"rotate(180deg)":"none", transition:".2s" }}>›</span>
        </button>
        {isOpen && (
          <div style={{ padding:"0 20px 16px" }}>
            <div style={{ padding:"13px 15px", background:"rgba(74,222,128,.04)", border:"1px solid rgba(74,222,128,.12)", borderRadius:10 }}>
              <div style={{ fontSize:13, color:"#4ade80", fontWeight:700, marginBottom:6 }}>🎯 なぜこの店舗を調査するか</div>
              <div style={{ fontSize:13, color:"#9ca3af", lineHeight:1.8, marginBottom:store.hypothesis?10:0 }}>{store.whyThisOne}</div>
              {store.hypothesis && <div style={{ fontSize:12, color:"#6b7280", lineHeight:1.8, borderTop:"1px solid #2a2a32", paddingTop:10 }}>{store.hypothesis}</div>}
            </div>
            {store.consolidated && (
              <div style={{ marginTop:8, padding:"9px 13px", background:"rgba(251,191,36,.06)", border:"1px solid rgba(251,191,36,.15)", borderRadius:8, fontSize:12, color:"#fbbf24" }}>⚠️ {store.consolidated}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}