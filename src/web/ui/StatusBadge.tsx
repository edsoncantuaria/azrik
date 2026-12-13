import { IconFlame, IconLeaf, IconWheatOff } from "./Icons";

const TAG_META: Record<string, { label: string; tone: "herb" | "butter" | "guava" | "teal" }> = {
  vegetariano: { label: "Vegetariano", tone: "herb" },
  vegano: { label: "Vegano", tone: "herb" },
  sem_gluten: { label: "Sem glúten", tone: "butter" },
  picante: { label: "Picante", tone: "guava" },
};

export function TagTile({ tag }: { tag: string }) {
  const meta = TAG_META[tag] ?? { label: tag, tone: "teal" as const };
  return (
    <span className={`tag-tile tag-tile--${meta.tone}`}>
      {(tag === "vegetariano" || tag === "vegano") && <IconLeaf size={13} />}
      {tag === "sem_gluten" && <IconWheatOff size={13} />}
      {tag === "picante" && <IconFlame size={13} />}
      <span>{meta.label}</span>
    </span>
  );
}

export function ConnectionPill({
  status,
  dark: _dark = false,
}: {
  status: "connecting" | "open" | "closed";
  dark?: boolean;
}) {
  const isOpen = status === "open";
  const label = isOpen ? "Ao vivo" : "Reconectando...";
  const bg = "#FFF6E3";
  const color = isOpen ? "#0B6166" : "#7D152B";

  return (
    <span
      role="status"
      aria-live="polite"
      style={{ background: bg, color, border: `1.5px solid ${color}` }}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-extrabold"
    >
      <span
        className={isOpen ? "pulse-dot" : ""}
        style={{
          width: 9,
          height: 9,
          borderRadius: "50%",
          background: color,
          display: "inline-block",
        }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
