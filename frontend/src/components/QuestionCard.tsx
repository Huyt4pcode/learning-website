import type { AnswerResponse, AttemptQuestion } from '../api/types';
import { emptyTf, LETTERS, TF_LABELS, TYPE_LABEL } from '../lib/questions';
import { MathText } from './MathText';

type Props = {
  question: AttemptQuestion;
  number: number;
  value: AnswerResponse | null;
  onChange?: (v: AnswerResponse) => void;
  locked?: boolean;
  showResult?: boolean;
  solutionOpen?: boolean;
};

export function QuestionCard({ question: q, number, value, onChange, locked = false, showResult = false, solutionOpen = true }: Props) {
  const result = showResult ? q.result : null;
  const correct = result?.correctAnswer;

  return (
    <article className="card question-card" aria-labelledby={`q-${q.id}-title`}>
      <header className="question-head">
        <h3 id={`q-${q.id}-title`} className="question-number">
          Câu {number}
        </h3>
        <span className={`badge badge-${q.type}`}>{TYPE_LABEL[q.type]}</span>
        <span className="muted small">{q.maxPoints.toLocaleString('vi-VN')} điểm</span>
        {result && (
          <span className={`badge ${result.isCorrect ? 'badge-ok' : 'badge-bad'}`}>
            {result.isCorrect ? 'Đúng' : 'Chưa đúng'} · {result.points.toLocaleString('vi-VN')}đ
          </span>
        )}
      </header>

      <MathText as="div" className="question-content" text={q.content} />

      {q.type === 'multiple_choice' && q.options && (
        <div className="options" role="radiogroup" aria-labelledby={`q-${q.id}-title`}>
          {q.options.map((opt, i) => {
            const selected = value !== null && 'index' in value && value.index === i;
            const isRight = correct && 'index' in correct && correct.index === i;
            const cls = ['option', selected && 'selected', result && isRight && 'correct', result && selected && !isRight && 'wrong']
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={selected}
                className={cls}
                disabled={locked}
                onClick={() => onChange?.({ index: i })}
              >
                <span className="option-letter">{LETTERS[i]}</span>
                <MathText text={opt} className="option-text" />
              </button>
            );
          })}
        </div>
      )}

      {q.type === 'true_false' && q.options && (
        <div className="tf-list">
          {q.options.map((stmt, i) => {
            const current = value && 'values' in value ? value.values : emptyTf(q.options!.length).values;
            const picked = current[i] ?? null;
            const right = correct && 'values' in correct ? correct.values[i] : undefined;
            const set = (v: boolean) => {
              const next = [...current];
              next[i] = v;
              onChange?.({ values: next });
            };
            const btn = (v: boolean, label: string) => {
              const cls = ['tf-btn', picked === v && 'selected', result && right === v && 'correct', result && picked === v && right !== v && 'wrong']
                .filter(Boolean)
                .join(' ');
              return (
                <button type="button" className={cls} disabled={locked} aria-pressed={picked === v} onClick={() => set(v)}>
                  {label}
                </button>
              );
            };
            return (
              <div className="tf-row" key={i}>
                <div className="tf-stmt">
                  <strong>{TF_LABELS[i]})</strong> <MathText text={stmt} />
                </div>
                <div className="tf-actions" role="group" aria-label={`Ý ${TF_LABELS[i]}`}>
                  {btn(true, 'Đúng')}
                  {btn(false, 'Sai')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {q.type === 'short_answer' && (
        <div className="short-answer">
          <label className="field">
            <span className="field-label">Đáp án của bạn</span>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              maxLength={100}
              placeholder="Ví dụ: 2,5 hoặc 1/4"
              value={value && 'text' in value ? value.text : ''}
              disabled={locked}
              onChange={(e) => onChange?.({ text: e.target.value })}
            />
          </label>
          {result && correct && 'accepted' in correct && (
            <p className="small">
              Đáp án đúng: <strong>{correct.accepted[0]?.replace('.', ',')}</strong>
            </p>
          )}
        </div>
      )}

      {result && result.solutionSteps.length > 0 && <Solution steps={result.solutionSteps} open={solutionOpen} />}
    </article>
  );
}

export function Solution({ steps, open = true }: { steps: string[]; open?: boolean }) {
  return (
    <details className="solution" open={open}>
      <summary>Lời giải từng bước</summary>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>
            <MathText text={s} />
          </li>
        ))}
      </ol>
    </details>
  );
}
