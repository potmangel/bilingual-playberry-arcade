import { Copy, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function SaveShareBar({ onSave, shareUrl, canSave }: { onSave: () => void; shareUrl: string; canSave: boolean }) {
  const { tx } = useI18n();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(tx("Share link copied!", "分享連結已複製！"));
    } catch {
      toast.error(tx("Couldn't copy, select the link below instead.", "無法複製，請手動選取下方連結。"));
    }
  };
  return (
    <div className="space-y-3 rounded-3xl bg-card p-4 shadow-pop">
      <div className="flex flex-wrap gap-2">
        <Button onClick={onSave} disabled={!canSave} className="btn-pop h-11 gap-2 px-5 font-bold"><Save className="h-4 w-4" />{tx("Save", "儲存")}</Button>
        <Button onClick={copy} disabled={!canSave} variant="secondary" className="btn-pop h-11 gap-2 px-5 font-bold"><Copy className="h-4 w-4" />{tx("Copy share link", "複製分享連結")}</Button>
      </div>
      {canSave && <input readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} aria-label={tx("Share link", "分享連結")} className="w-full truncate rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground" />}
      {!canSave && <p className="text-sm font-semibold text-destructive">{tx("Add a title and fill in every field to save.", "請填寫標題和所有欄位後再儲存。")}</p>}
    </div>
  );
}
