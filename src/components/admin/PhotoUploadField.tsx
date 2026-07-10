import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { uploadPhoto } from "@/lib/uploads";
import { useApp } from "@/lib/app-settings";

interface Props {
  label: string;
  value: string;
  folder: string;
  onChange: (url: string) => void;
  className?: string;
}

export function PhotoUploadField({ label, value, folder, onChange, className }: Props) {
  const { t } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = () => inputRef.current?.click();

  const handleFile = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("up.tooLarge"));
      return;
    }
    setBusy(true);
    try {
      const { url } = await uploadPhoto(folder, file);
      onChange(url);
      toast.success(t("up.uploaded"));
    } catch (e) {
      toast.error(t("up.failed"), { description: (e as Error).message });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <User className="h-8 w-8" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button type="button" variant="outline" size="sm" onClick={pick} disabled={busy}>
            <Upload className="mr-1.5 h-3.5 w-3.5" />
            {busy ? t("up.uploading") : value ? t("up.change") : t("up.upload")}
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => onChange("")}
              disabled={busy}
            >
              <X className="mr-1.5 h-3.5 w-3.5" />
              {t("up.remove")}
            </Button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
        }}
      />
    </div>
  );
}
