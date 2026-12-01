export const GAMES = [
  { slug: "wheel", to: "/play/wheel", emoji: "🎡", en: "Lucky Wheel", zh: "幸運轉盤", descEn: "Spin to pick names, chores or prizes.", descZh: "轉一轉，抽名字、分工作、選獎勵。", tone: "bg-peach", cat: "play" },
  { slug: "points", to: "/play/points", emoji: "🏆", en: "Points Wheel", zh: "分數轉盤", descEn: "Players take turns spinning for points.", descZh: "輪流轉盤，自動記分。", tone: "bg-mint", cat: "play" },
  { slug: "gacha", to: "/play/gacha", emoji: "🎁", en: "Gacha Time", zh: "扭蛋時間", descEn: "Turn the machine and collect cute stickers.", descZh: "扭一扭，收集可愛貼紙。", tone: "bg-lavender", cat: "play" },
  { slug: "quiz", to: "/play/quiz", emoji: "❓", en: "Quiz Time", zh: "測驗時間", descEn: "Answer questions and earn stars.", descZh: "回答問題，贏得星星。", tone: "bg-sky", cat: "learn" },
  { slug: "match", to: "/play/match", emoji: "🧩", en: "Match Up", zh: "配對遊戲", descEn: "Flip cards to match pictures and words.", descZh: "翻翻卡片，把圖和字配成對。", tone: "bg-butter", cat: "learn" },
] as const;
