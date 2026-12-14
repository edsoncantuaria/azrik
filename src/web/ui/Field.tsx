import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { MorphIcon } from "morphicons/react";

/** Chevron de estado (fechado/aberto) com morph de mola; respeita reduced-motion do sistema. */
export function StateChevron({ open }: { open: boolean }) {
  return (
    <MorphIcon
      className="pop-chev"
      icon={open ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"}
      size={14}
      strokeWidth={2.2}
      reducedMotion="user"
      aria-hidden="true"
    />
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <span id={`${id}-hint`} className="field__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-err`} role="alert" className="field__error">
          {error}
        </span>
      )}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement>;

function synthetic(value: string): ChangeEvent<HTMLInputElement> {
  return { target: { value } } as ChangeEvent<HTMLInputElement>;
}

/** Campo de texto; number/date/file viram componentes próprios, sem UI nativa visível. */
export function Input({ className = "", type, ...props }: InputProps) {
  if (type === "number") return <IntInput className={className} {...props} />;
  if (type === "date") return <DateInput className={className} {...props} />;
  if (type === "file") return <FileInput className={className} {...props} />;
  return <input className={`field__input ${className}`.trim()} type={type} {...props} />;
}

function IntInput({ className = "", value, min, max, onChange, id, ...rest }: InputProps) {
  const num = Number(value ?? 0);
  const lo = min === undefined ? -Infinity : Number(min);
  const hi = max === undefined ? Infinity : Number(max);
  const clamp = (n: number) => Math.min(hi, Math.max(lo, Math.floor(n) || 0));
  const emit = (n: number) => onChange?.(synthetic(String(clamp(n))));
  return (
    <span className={`int-field ${className}`.trim()}>
      <button
        type="button"
        className="int-step"
        aria-label="Diminuir"
        disabled={num <= lo}
        onClick={() => emit(num - 1)}
      >
        −
      </button>
      <input
        {...rest}
        id={id}
        className="field__input int-input tabular-nums"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange?.(synthetic(e.target.value.replace(/[^\d-]/g, "")))}
        onBlur={(e) => emit(Number(e.target.value) || 0)}
      />
      <button
        type="button"
        className="int-step"
        aria-label="Aumentar"
        disabled={num >= hi}
        onClick={() => emit(num + 1)}
      >
        +
      </button>
    </span>
  );
}

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

function DateInput({ className = "", value, onChange, id, required, ...rest }: InputProps) {
  const text = String(value ?? "");
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.test(text) ? text.split("-").map(Number) : null;
  const parsed = parts ? { y: parts[0] ?? 0, m: parts[1] ?? 1, d: parts[2] ?? 1 } : null;
  const today = new Date();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() =>
    parsed ? { y: parsed.y, m: parsed.m - 1 } : { y: today.getFullYear(), m: today.getMonth() },
  );
  const wrap = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const label = parsed
    ? `${String(parsed.d).padStart(2, "0")}/${String(parsed.m).padStart(2, "0")}/${parsed.y}`
    : "Escolher data";
  const move = (delta: number) =>
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  const pick = (v: string) => {
    onChange?.(synthetic(v));
    setOpen(false);
    wrap.current?.querySelector<HTMLButtonElement>("button")?.focus();
  };
  return (
    <span ref={wrap} className={`pop-field ${className}`.trim()}>
      <button
        {...(rest as Record<string, unknown>)}
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={rest["aria-label"] ? `${rest["aria-label"]}: ${label}` : label}
        className="field__input pop-btn tabular-nums"
        onClick={() => {
          if (parsed) setView({ y: parsed.y, m: parsed.m - 1 });
          setOpen(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <span className={parsed ? undefined : "pop-placeholder"}>{label}</span>
        <StateChevron open={open} />
      </button>
      {open && (
        <span
          role="dialog"
          aria-label={label}
          className="cal-pop"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
        >
          <span className="cal-head">
            <button
              type="button"
              className="cal-nav"
              aria-label="Mês anterior"
              onClick={() => move(-1)}
            >
              ‹
            </button>
            <b>
              {MONTHS[view.m] ?? ""} {view.y}
            </b>
            <button
              type="button"
              className="cal-nav"
              aria-label="Próximo mês"
              onClick={() => move(1)}
            >
              ›
            </button>
          </span>
          <span className="cal-grid" aria-hidden="true">
            {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
              <span key={i} className="cal-dow">
                {d}
              </span>
            ))}
          </span>
          <span className="cal-grid">
            {Array.from({ length: first }, (_, i) => (
              <span key={`e${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
              const v = iso(view.y, view.m, d);
              const isToday = v === iso(today.getFullYear(), today.getMonth(), today.getDate());
              return (
                <button
                  type="button"
                  key={d}
                  aria-pressed={v === text}
                  aria-label={v}
                  className={`cal-day tabular-nums${v === text ? " sel" : ""}${isToday ? " today" : ""}`}
                  onClick={() => pick(v)}
                >
                  {d}
                </button>
              );
            })}
          </span>
          <span className="cal-foot">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => pick(iso(today.getFullYear(), today.getMonth(), today.getDate()))}
            >
              Hoje
            </button>
            {!required && text && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => pick("")}>
                Limpar
              </button>
            )}
          </span>
        </span>
      )}
    </span>
  );
}

function FileInput({ className = "", onChange, id, accept, ...rest }: InputProps) {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  return (
    <span className={`file-field ${className}`.trim()}>
      <button
        type="button"
        className="btn btn--teal btn--sm"
        aria-label={name ? `Trocar arquivo: ${name}` : "Escolher arquivo"}
        onClick={() => input.current?.click()}
      >
        {name ? "Trocar foto" : "Escolher foto"}
      </button>
      <span className={name ? "file-name" : "file-name pop-placeholder"}>
        {name || "Nenhuma foto escolhida"}
      </span>
      <input
        {...rest}
        ref={input}
        id={id}
        type="file"
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          setName(e.target.files?.[0]?.name ?? "");
          onChange?.(e);
        }}
      />
    </span>
  );
}

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`field__textarea ${className}`.trim()} {...props} />;
}

/** Seletor próprio (listbox acessível) com a mesma API do select nativo. */
export function Select({
  className = "",
  children,
  value,
  onChange,
  id,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  const options = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const p = child.props as { value?: string | number; children?: ReactNode };
      return { value: String(p.value ?? ""), label: String(p.children ?? "") };
    });
  const current = String(value ?? options[0]?.value ?? "");
  const selected = options.find((o) => o.value === current);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  const pick = (v: string) => {
    onChange?.({ target: { value: v } } as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
    wrap.current?.querySelector<HTMLButtonElement>("button")?.focus();
  };
  const openList = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === current),
      ),
    );
    setOpen(true);
  };
  return (
    <span ref={wrap} className={`pop-field ${className}`.trim()}>
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={
          rest["aria-label"]
            ? `${rest["aria-label"]}: ${selected?.label ?? ""}`
            : (selected?.label ?? "")
        }
        className="field__select pop-btn"
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) openList();
            else
              setActive((a) =>
                Math.min(options.length - 1, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))),
              );
          } else if (open && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            const o = options[active];
            if (o) pick(o.value);
          } else if (e.key === "Escape") setOpen(false);
        }}
      >
        <span>{selected?.label ?? ""}</span>
        <StateChevron open={open} />
      </button>
      {open && (
        <span role="listbox" className="sel-pop">
          {options.map((o, i) => (
            <button
              type="button"
              key={o.value}
              role="option"
              aria-selected={o.value === current}
              className={`sel-opt${i === active ? " active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(o.value)}
            >
              <span>{o.label}</span>
              {o.value === current && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
