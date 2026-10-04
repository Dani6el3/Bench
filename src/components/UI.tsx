import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Home,
  LayoutGrid,
  Search,
  BookOpen,
  User,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Check,
  CheckCheck,
  Clock,
  Timer,
  WifiOff,
  Download,
  Sun,
  Moon,
  Monitor,
  Pin,
  Bookmark,
  FlaskConical,
  Microscope,
  Droplet,
  Layers,
  Syringe,
  ShieldCheck,
  AlertTriangle,
  X,
  Play,
  RotateCcw,
  FileText,
  Plus,
  Camera,
  Settings,
  SlidersHorizontal,
  GraduationCap,
} from "lucide-react";
const icons = {
  home: Home,
  grid: LayoutGrid,
  search: Search,
  study: BookOpen,
  user: User,
  external: ArrowUpRight,
  back: ArrowLeft,
  next: ArrowRight,
  chevron: ChevronRight,
  down: ChevronDown,
  check: Check,
  checks: CheckCheck,
  clock: Clock,
  timer: Timer,
  offline: WifiOff,
  download: Download,
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  pin: Pin,
  bookmark: Bookmark,
  flask: FlaskConical,
  micro: Microscope,
  drop: Droplet,
  layers: Layers,
  syringe: Syringe,
  shield: ShieldCheck,
  warning: AlertTriangle,
  close: X,
  play: Play,
  reset: RotateCcw,
  file: FileText,
  plus: Plus,
  camera: Camera,
  settings: Settings,
  filter: SlidersHorizontal,
  graduate: GraduationCap,
};
export type IconName = keyof typeof icons;
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const Component = icons[name];
  return <Component size={size} strokeWidth={1.7} aria-hidden="true" />;
}
export function Empty({
  title,
  children,
  icon = "file",
}: {
  title: string;
  children: ReactNode;
  icon?: IconName;
}) {
  return (
    <div className="empty">
      <div className="icon-tile">
        <Icon name={icon} size={26} />
      </div>
      <h3>{title}</h3>
      <div className="muted">{children}</div>
    </div>
  );
}
export function Notice({
  children,
  title = "Confirm at bench",
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <div className="notice">
      <Icon name="warning" />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.showModal();
    return () => {
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="sheet-top">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="sheet-body">{children}</div>
    </dialog>
  );
}
export function GramVisual() {
  return (
    <div className="gram-grid">
      {[
        ["GNB", "Gram-negative Bacilli", "bacilli", "negative"],
        ["GPB", "Gram-positive Bacilli", "bacilli", "positive"],
        ["GNC", "Gram-negative cocci", "cocci", "negative"],
        ["GPC", "Gram-positive cocci", "cocci", "positive"],
      ].map(([label, name, shape, colour]) => (
        <div className="gram-card" key={label}>
          <div className={`organisms ${shape} ${colour}`} aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <b>{label}</b>
          <span>{name}</span>
        </div>
      ))}
    </div>
  );
}
export function AgglutinationVisual() {
  return (
    <div>
      <p className="muted small">
        Schematic grouping only — not a validated grading chart.
      </p>
      <div className="grade-grid">
        {["0", "1+", "2+", "3+", "4+"].map((grade, i) => (
          <div key={grade}>
            <svg
              viewBox="0 0 70 65"
              role="img"
              aria-label={`Conceptual ${grade} clustering`}
            >
              <rect
                x="5"
                y="4"
                width="60"
                height="54"
                rx="16"
                fill="none"
                stroke="currentColor"
                opacity=".25"
              />
              {Array.from({ length: 12 }, (_, j) => (
                <circle
                  key={j}
                  cx={
                    i === 4
                      ? 35 + Math.cos(j) * 7
                      : 15 + (j % 4) * (13 - i * 2) + i * 3
                  }
                  cy={
                    i === 4
                      ? 30 + Math.sin(j) * 7
                      : 16 + Math.floor(j / 4) * (14 - i * 2) + i * 3
                  }
                  r={2 + i * 0.55}
                  fill="currentColor"
                />
              ))}
            </svg>
            <b>{grade}</b>
            <small>
              {
                [
                  "Dispersed",
                  "Small clusters",
                  "More clustering",
                  "Large clusters",
                  "One cluster",
                ][i]
              }
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}
export function RangeBar({
  label,
  low,
  high,
  unit,
  context,
}: {
  label: string;
  low: number;
  high: number;
  unit: string;
  context: string;
}) {
  return (
    <div className="range-card">
      <strong>{label}</strong>
      <div className="range-rail" aria-hidden="true">
        <span />
      </div>
      <div className="row between mono">
        <span>
          {low} {unit}
        </span>
        <span>
          {high} {unit}
        </span>
      </div>
      <p className="small muted">{context}</p>
    </div>
  );
}
export function useTick() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const interval = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return now;
}
