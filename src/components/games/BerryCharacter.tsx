import waiting from "@/assets/berry-waiting.asset.json";
import happy from "@/assets/berry-happy.asset.json";
import joyful from "@/assets/berry-joyful.asset.json";
import sad from "@/assets/berry-sad.asset.json";
import crying from "@/assets/berry-crying.asset.json";
import spinning from "@/assets/berry-spinning.asset.json";
import type { BerryMood } from "@/lib/game-logic";
import { useI18n } from "@/lib/i18n";

const poses = { waiting, happy, joyful, sad, crying, spinning };

export function BerryCharacter({ mood }: { mood: BerryMood }) {
  const { tx } = useI18n();
  const labels = {
    waiting: tx("Pink character waiting", "粉紅角色等待中"),
    happy: tx("Pink character smiling", "粉紅角色開心微笑"),
    joyful: tx("Pink character celebrating", "粉紅角色歡樂慶祝"),
    sad: tx("Pink character looking sad", "粉紅角色難過"),
    crying: tx("Pink character crying", "粉紅角色哭哭"),
    spinning: tx("Pink character pushing the wheel", "粉紅角色推動轉盤"),
  };
  return <div className="farm-mascot" data-mood={mood}>
    <img key={mood} src={poses[mood].url} alt={labels[mood]} width={400} height={400} />
    <div hidden>{Object.values(poses).map((pose) => <img key={pose.url} src={pose.url} alt="" />)}</div>
  </div>;
}