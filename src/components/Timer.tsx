import { useState } from "react";
import { useStore, updateState } from "../lib/store";
import { formatTime, remaining } from "../lib/core";
import { Icon, useTick, Notice } from "./UI";
export function ActiveTimer({ compact = false }: { compact?: boolean }) {
  const { timer } = useStore();
  const now = useTick();
  if (!timer) return null;
  const left = remaining(timer.deadline, now);
  return (
    <div
      className={`timer-card ${left === 0 ? "expired" : ""} ${compact ? "compact" : ""}`}
    >
      <div className="row between">
        <span className="row">
          <Icon name="timer" />
          <strong>{left === 0 ? "Timer elapsed" : timer.label}</strong>
        </span>
        <span
          className="timer-digits mono"
          role="timer"
          aria-label={`${left} seconds remaining`}
        >
          {formatTime(left)}
        </span>
      </div>
      {!compact && (
        <>
          <p className="small muted">
            User-entered duration · {timer.procedureId} · Time is recovered
            after backgrounding. No closed-app alarm is guaranteed. Changing the
            device clock affects this timer.
          </p>
          <button
            className="button secondary"
            onClick={() => updateState({ timer: null })}
          >
            {left === 0 ? "Dismiss timer" : "Cancel timer"}
          </button>
        </>
      )}
    </div>
  );
}
export function TimerSetup({
  procedureId,
  label,
}: {
  procedureId: string;
  label: string;
}) {
  const { timer } = useStore();
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const total = Number(minutes) * 60 + Number(seconds);
  const valid =
    /^\d*$/.test(minutes) &&
    /^\d*$/.test(seconds) &&
    Number(seconds) < 60 &&
    total > 0 &&
    total <= 604800;
  return (
    <div className="timer-setup">
      <h3 className="row">
        <Icon name="timer" />
        {label}
      </h3>
      <p className="small muted">
        Enter the duration from your confirmed SOP. No default is supplied.
      </p>
      {timer ? (
        <p className="small">
          A timer is already active. Cancel or dismiss it before starting
          another.
        </p>
      ) : (
        <>
          <div className="timer-fields">
            <label>
              Minutes
              <input
                inputMode="numeric"
                type="text"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="0"
              />
            </label>
            <label>
              Seconds
              <input
                inputMode="numeric"
                type="text"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                placeholder="0"
              />
            </label>
          </div>
          <button
            className="button secondary full"
            disabled={!valid}
            onClick={() => {
              const now = Date.now();
              updateState({
                timer: {
                  procedureId,
                  label,
                  startedAt: now,
                  deadline: now + total * 1000,
                },
              });
            }}
          >
            Start timer
          </button>
          {(minutes || seconds) && !valid && (
            <Notice title="Enter a valid duration">
              Use whole minutes and seconds (0–59), up to seven days total.
            </Notice>
          )}
        </>
      )}
    </div>
  );
}
