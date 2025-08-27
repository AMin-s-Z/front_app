import { useRef } from "react";

export default function AvatarUploader({
  value,
  onChange,
  label = "Avatar",
  hint,
}: {
  value: string | null;
  onChange: (b64: string | null) => void;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const pick = () => inputRef.current?.click();

  const onFile = (f?: File) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(f);
  };

  return (
    <div>
      <div style={{ marginBottom: 8, fontWeight: 600 }}>{label}</div>
      <div style={{ display: "grid", placeItems: "center", gap: 12 }}>
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            overflow: "hidden",
            border: "1px solid var(--border)",
            background: "var(--muted)",
            display: "grid",
            placeItems: "center",
          }}
        >
          {value ? (
            <img src={value} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>بدون تصویر</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-outline" onClick={pick}>انتخاب تصویر</button>
          {value && (
            <button className="btn btn-ghost" onClick={() => onChange(null)}>حذف</button>
          )}
        </div>
        {hint && <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{hint}</div>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => onFile(e.target.files?.[0] as File)}
      />
    </div>
  );
}
