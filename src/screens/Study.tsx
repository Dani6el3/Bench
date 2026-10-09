import { StudyExtras } from '../components/StudyExtras';
import { LocalText } from '../components/LocalConfirmation';
import { DailyDrill } from "../components/DailyDrill";
import { completeLearning } from "../lib/learning";
import { useState } from "react";
import { procedures } from "../content";
import { useStore, getState, updateState } from "../lib/store";
import { nextReview } from "../lib/core";
import { Icon, Empty } from "../components/UI";
import { SourceLine } from "../components/ManualContent";
import { ManualCard } from "./Library";
const allCards = procedures.flatMap((p) =>
  p.qa.map((q) => ({ key: `${p.id}:${p.version}:${q.id}`, p, q })),
);
export function Study() {
  const state = useStore();
  const [filter, setFilter] = useState("due");
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [undo, setUndo] = useState<{
    cards: typeof state.cards;
    index: number;
  } | null>(null);
  const due = allCards.filter(
    (c) => !state.cards[c.key] || state.cards[c.key].due <= Date.now(),
  );
  const weak = allCards.filter((c) => state.cards[c.key]?.weak);
  const card = allCards.find((c) => c.key === queue?.[index]);
  const start = (keys: string[]) => {
    setQueue(keys);
    setIndex(0);
    setReveal(false);
    setUndo(null);
  };
  if (queue)
    return (
      <>
        <button className="back-link" onClick={() => setQueue(null)}>
          <Icon name="back" />
          Back to Study
        </button>
        {card ? (
          <>
            <div className="row between">
              <p className="eyebrow">RECALL / {card.p.title}</p>
              <span className="mono small muted">
                {index + 1} / {queue.length}
              </span>
            </div>
            <div className="quiz-card">
              <span className="icon-tile">
                <Icon name="study" />
              </span>
              <h1>{card.q.question}</h1>
              {reveal ? (
                <div className="quiz-answer">
                  <p><LocalText p={card.p} text={card.q.answer}/></p>
                  <SourceLine p={card.p} ids={card.q.sourceIds} />
                  <a className="text-link" href={`#/p/${card.p.id}/qa`}>
                    Read in manual
                    <Icon name="external" size={16} />
                  </a>
                </div>
              ) : (
                <button
                  className="button primary full"
                  onClick={() => setReveal(true)}
                >
                  Reveal answer
                </button>
              )}
            </div>
            {reveal && (
              <div className="grade-actions">
                {(["again", "hard", "good"] as const).map((grade) => (
                  <button
                    className="button secondary"
                    key={grade}
                    onClick={() => {
                      setUndo({ cards: getState().cards, index });
                      updateState({
                        quizCompleted:
                          state.quizCompleted || index + 1 === queue.length,
                        cards: {
                          ...getState().cards,
                          [card.key]: nextReview(
                            state.cards[card.key]?.days || 0,
                            grade,
                          ),
                        },
                      });
                      if(index + 1 === queue.length) { completeLearning("review"); setUndo(null); }
                      setIndex((i) => i + 1);
                      setReveal(false);
                    }}
                  >
                    <strong>
                      {grade === "again"
                        ? "Again"
                        : grade === "hard"
                          ? "Hard"
                          : "Good"}
                    </strong>
                    <small>
                      {grade === "again"
                        ? "10 minutes"
                        : grade === "hard"
                          ? "1 day"
                          : `${nextReview(state.cards[card.key]?.days || 0, "good").days} day(s)`}
                    </small>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <Empty title="Review session complete" icon="checks">
            <p>
              Your next review dates are saved locally. This measures recall,
              not clinical competency.
            </p>
            <button className="button primary" onClick={() => setQueue(null)}>
              Back to Study
            </button>
          </Empty>
        )}
        {undo && (
          <button
            className="text-link"
            onClick={() => {
              updateState({ cards: undo.cards });
              setIndex(undo.index);
              setReveal(true);
              setUndo(null);
            }}
          >
            Undo last rating
            <Icon name="reset" size={16} />
          </button>
        )}
      </>
    );
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">BUILD UNDERSTANDING, NOT A STREAK</p>
        <h1>
          A little recall.
          <br />A stronger foundation.
        </h1>
        <p className="lede">
          Questions from your manuals. Answers with their sources.
        </p>
      </div>
      <DailyDrill />
      <a className="button secondary" href="#/competency">Competency log &amp; supervisor inbox</a>
      <div className="study-banner">
        <div>
          <p className="eyebrow">READY TO REVIEW</p>
          <h2>
            <span className="mono">{due.length}</span> cards due
          </h2>
          <p>
            Unseen cards are included. Review intervals adapt to your rating.
          </p>
        </div>
        <button
          className="button light"
          disabled={!due.length}
          onClick={() => start(due.map((c) => c.key))}
        >
          Start review
          <Icon name="next" />
        </button>
      </div>
      <div className="chips tabs">
        {[
          ["due", "Question banks"],
          ["weak", `Weak spots (${weak.length})`],
          ["saved", `Bookmarks (${state.bookmarks.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            className={filter === id ? "chip active" : "chip"}
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
          >
            {label}
          </button>
        ))}
      </div>
      {filter === "saved" ? (
        <div className="manual-list">
          {procedures
            .filter((p) => state.bookmarks.includes(p.id))
            .map((p) => (
              <ManualCard p={p} key={p.id} />
            ))}
          {!state.bookmarks.length && (
            <Empty title="Keep a useful manual close" icon="bookmark">
              Use the bookmark button on a manual. Saved manuals appear here.
            </Empty>
          )}
        </div>
      ) : filter === "weak" ? (
        weak.length ? (
          <>
            <button
              className="button primary"
              onClick={() => start(weak.map((c) => c.key))}
            >
              Revise weak spots
              <Icon name="next" />
            </button>
            <div className="question-list">
              {weak.map((c) => (
                <div className="panel" key={c.key}>
                  <p className="eyebrow">{c.p.benchId} · {c.p.title}</p>
                  <h3>{c.q.question}</h3>
                </div>
              ))}
            </div>
          </>
        ) : (
          <Empty title="No weak spots recorded" icon="study">
            Questions rated Again or Hard appear here until you rate them Good.
          </Empty>
        )
      ) : (
        <div className="manual-list">
          {procedures.filter(p=>p.qa.length>0).map((p) => (
            <div className="study-bank" key={p.id}>
              <div>
                <p className="eyebrow">{p.subtitle}</p>
                <h2>{p.title}</h2>
                <p className="muted">{p.qa.length} sourced questions</p>
              </div>
              <button
                className="button secondary"
                onClick={() =>
                  start(
                    allCards.filter((c) => c.p.id === p.id).map((c) => c.key),
                  )
                }
              >
                Practise
                <Icon name="next" />
              </button>
            </div>
          ))}
        </div>
      )}
      <StudyExtras />
      <p className="small muted space-top">
        Scheduling: Again in 10 minutes, Hard in 1 day, Good doubles the
        previous interval (1–90 days). This is a simple local recall scheduler,
        not a validated assessment.
      </p>
    </>
  );
}
