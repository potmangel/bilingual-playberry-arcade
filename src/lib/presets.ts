import type { Lang } from "./i18n";
import type { QuizData, WheelData } from "./game-logic";

export function defaultWheel(lang: Lang): WheelData {
  return lang === "zh"
    ? { title: "今天誰先上台？", entries: ["小美", "阿明", "小華", "佳佳", "大雄", "安安"] }
    : { title: "Who goes first?", entries: ["Mia", "Leo", "Ava", "Noah", "Zoe", "Max"] };
}

export function defaultQuiz(lang: Lang): QuizData {
  return lang === "zh"
    ? {
        title: "趣味常識小測驗",
        questions: [
          { question: "彩虹有幾種顏色？", options: ["5 種", "7 種", "9 種", "3 種"], answer: 1 },
          { question: "哪一種動物會跳？", options: ["蝸牛", "烏龜", "袋鼠", "金魚"], answer: 2 },
          { question: "3 + 4 = ?", options: ["6", "7", "8", "12"], answer: 1 },
          { question: "太陽從哪邊升起？", options: ["東邊", "西邊", "南邊", "北邊"], answer: 0 },
          { question: "冰融化會變成什麼？", options: ["沙子", "空氣", "水", "石頭"], answer: 2 },
        ],
      }
    : {
        title: "Fun Facts Quiz",
        questions: [
          { question: "How many colours are in a rainbow?", options: ["5", "7", "9", "3"], answer: 1 },
          { question: "Which animal hops?", options: ["Snail", "Turtle", "Kangaroo", "Goldfish"], answer: 2 },
          { question: "3 + 4 = ?", options: ["6", "7", "8", "12"], answer: 1 },
          { question: "Where does the sun rise?", options: ["East", "West", "South", "North"], answer: 0 },
          { question: "What does ice turn into when it melts?", options: ["Sand", "Air", "Water", "Stone"], answer: 2 },
        ],
      };
}
