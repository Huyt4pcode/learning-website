import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import type { AnswerResponse, Attempt, AttemptQuestion } from '../api/types';
import { Countdown, formatDuration } from '../components/Countdown';
import { ErrorBox } from '../components/ErrorBox';
import { QuestionCard } from '../components/QuestionCard';
import { Spinner } from '../components/Spinner';
import { hasAny, isComplete } from '../lib/questions';

export function AttemptPage() {
  const { id = '' } = useParams();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(() => {
    setError(null);
    api.getAttempt(id).then((r) => setAttempt(r.attempt), setError);
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorBox error={error} onRetry={load} />;
  if (!attempt) return <Spinner />;
  if (attempt.submittedAt) return <ResultView attempt={attempt} />;
  return attempt.mode === 'practice' ? (
    <PracticeRunner key={attempt.id} attempt={attempt} onFinished={setAttempt} />
  ) : (
    <ExamRunner key={attempt.id} attempt={attempt} onFinished={setAttempt} onReload={load} />
  );
}

/* ---------------------------- Luyện tập ---------------------------- */

function PracticeRunner({ attempt, onFinished }: { attempt: Attempt; onFinished: (a: Attempt) => void }) {
  const [questions, setQuestions] = useState<AttemptQuestion[]>(attempt.questions);
  const firstOpen = questions.findIndex((q) => !q.result);
  const [current, setCurrent] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [drafts, setDrafts] = useState<Record<number, AnswerResponse | null>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const q = questions[current]!;
  const answered = questions.filter((x) => x.result).length;
  const value = q.response ?? drafts[q.id] ?? null;
  const isLast = current === questions.length - 1;

  const check = async () => {
    if (!isComplete(q, value)) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api.saveAnswer(attempt.id, q.id, value);
      setQuestions((qs) => qs.map((x) => (x.id === q.id ? r.question : x)));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    setBusy(true);
    try {
      onFinished((await api.submitAttempt(attempt.id)).attempt);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  return (
    <div className="runner">
      <div className="runner-bar">
        <div>
          <strong>Luyện tập</strong>
          <span className="muted small"> · {attempt.chapter?.title ?? 'Câu hay làm sai'}</span>
        </div>
        <div className="small">
          {answered}/{questions.length} câu
        </div>
      </div>
      <div className="progress-track" aria-hidden>
        <div className="progress-fill" style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>

      <nav className="qnav" aria-label="Chọn câu">
        {questions.map((x, i) => (
          <button
            key={x.id}
            className={['qnav-item', i === current && 'current', x.result && (x.result.isCorrect ? 'ok' : 'bad')].filter(Boolean).join(' ')}
            onClick={() => setCurrent(i)}
            aria-current={i === current}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      <QuestionCard
        question={q}
        number={current + 1}
        value={value}
        locked={!!q.result || busy}
        showResult={!!q.result}
        onChange={(v) => setDrafts((d) => ({ ...d, [q.id]: v }))}
      />
      <ErrorBox error={error} />

      <div className="runner-actions">
        <button className="btn" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
          ← Trước
        </button>
        {!q.result ? (
          <button className="btn btn-primary" disabled={busy || !isComplete(q, value)} onClick={check}>
            {busy ? 'Đang chấm…' : 'Kiểm tra'}
          </button>
        ) : isLast ? (
          <button className="btn btn-primary" disabled={busy} onClick={finish}>
            Hoàn thành
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>
            Câu tiếp →
          </button>
        )}
      </div>
      {!isLast && answered > 0 && (
        <button className="btn btn-ghost btn-block" disabled={busy} onClick={finish}>
          Kết thúc sớm & xem kết quả
        </button>
      )}
    </div>
  );
}

/* ---------------------------- Thi thử ---------------------------- */

type SaveState = 'saving' | 'saved' | 'error';

function ExamRunner({ attempt, onFinished, onReload }: { attempt: Attempt; onFinished: (a: Attempt) => void; onReload: () => void }) {
  const [drafts, setDrafts] = useState<Record<number, AnswerResponse | null>>(() =>
    Object.fromEntries(attempt.questions.map((q) => [q.id, q.response])),
  );
  const [saveState, setSaveState] = useState<Record<number, SaveState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const timers = useRef(new Map<number, number>());
  const draftsRef = useRef(drafts);
  draftsRef.current = drafts;
  const done = useRef(false);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const persist = useCallback(
    async (qid: number) => {
      const r = draftsRef.current[qid];
      if (!hasAny(r) || done.current) return;
      setSaveState((s) => ({ ...s, [qid]: 'saving' }));
      try {
        await api.saveAnswer(attempt.id, qid, r!);
        setSaveState((s) => ({ ...s, [qid]: 'saved' }));
      } catch (e) {
        setSaveState((s) => ({ ...s, [qid]: 'error' }));
        if (e instanceof ApiError && e.status === 409) onReload(); // hết giờ / đã nộp ở thiết bị khác
      }
    },
    [attempt.id, onReload],
  );

  const change = (q: AttemptQuestion, v: AnswerResponse) => {
    setDrafts((d) => ({ ...d, [q.id]: v }));
    const old = timers.current.get(q.id);
    if (old) window.clearTimeout(old);
    timers.current.set(q.id, window.setTimeout(() => void persist(q.id), q.type === 'short_answer' ? 800 : 250));
  };

  const submit = useCallback(
    async (auto = false) => {
      if (done.current) return;
      const unanswered = attempt.questions.filter((q) => !hasAny(draftsRef.current[q.id])).length;
      if (!auto && !window.confirm(unanswered ? `Còn ${unanswered} câu chưa làm. Nộp bài?` : 'Nộp bài?')) return;
      done.current = true;
      timers.current.forEach((t) => window.clearTimeout(t));
      setSubmitting(true);
      setError(null);
      try {
        const answers = attempt.questions
          .map((q) => ({ questionId: q.id, response: draftsRef.current[q.id] }))
          .filter((a): a is { questionId: number; response: AnswerResponse } => hasAny(a.response));
        onFinished((await api.submitAttempt(attempt.id, answers)).attempt);
      } catch (e) {
        if (e instanceof ApiError && e.code === 'already_submitted') return onReload();
        done.current = false;
        setSubmitting(false);
        setError(e);
      }
    },
    [attempt, onFinished, onReload],
  );

  const answeredCount = useMemo(() => attempt.questions.filter((q) => hasAny(drafts[q.id])).length, [attempt.questions, drafts]);
  const anySaving = Object.values(saveState).includes('saving');
  const anyError = Object.values(saveState).includes('error');

  return (
    <div className="runner">
      <div className="runner-bar sticky">
        <div>
          <strong>Thi thử</strong>
          <span className="muted small"> · {attempt.exam?.title ?? attempt.chapter?.title ?? 'Tổng hợp'}</span>
          <div className="small muted">
            {answeredCount}/{attempt.totalCount} đã làm · {anyError ? '⚠ lưu lỗi' : anySaving ? 'đang lưu…' : 'đã đồng bộ'}
          </div>
        </div>
        {attempt.deadline && <Countdown deadline={attempt.deadline} serverNow={attempt.serverNow} onExpire={() => void submit(true)} />}
        <button className="btn btn-primary btn-sm" disabled={submitting} onClick={() => void submit()}>
          {submitting ? 'Đang nộp…' : 'Nộp bài'}
        </button>
      </div>

      <nav className="qnav" aria-label="Danh sách câu">
        {attempt.questions.map((q, i) => (
          <a key={q.id} href={`#q-${q.id}`} className={['qnav-item', hasAny(drafts[q.id]) && 'done'].filter(Boolean).join(' ')}>
            {i + 1}
          </a>
        ))}
      </nav>
      <ErrorBox error={error} />

      {attempt.questions.map((q, i) => (
        <div key={q.id} id={`q-${q.id}`} className="anchor">
          <QuestionCard question={q} number={i + 1} value={drafts[q.id] ?? null} locked={submitting} onChange={(v) => change(q, v)} />
        </div>
      ))}

      <button className="btn btn-primary btn-block" disabled={submitting} onClick={() => void submit()}>
        Nộp bài
      </button>
    </div>
  );
}

/* ---------------------------- Kết quả ---------------------------- */

function ResultView({ attempt }: { attempt: Attempt }) {
  const navigate = useNavigate();
  const score = attempt.score ?? 0;
  const tone = score >= 8 ? 'good' : score >= 5 ? 'mid' : 'low';
  const [onlyWrong, setOnlyWrong] = useState(false);
  const shown = onlyWrong ? attempt.questions.filter((q) => !q.result?.isCorrect) : attempt.questions;

  return (
    <div className="runner">
      <section className={`card result-hero result-${tone}`}>
        <div className="result-score">
          {score.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}
          <span>/10</span>
        </div>
        <div>
          <div>
            <strong>{attempt.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}</strong> · {attempt.exam?.title ?? attempt.chapter?.title ?? (attempt.mode === 'exam' ? 'Tổng hợp' : 'Câu hay sai')}
          </div>
          <div className="muted small">
            Đúng hoàn toàn {attempt.correctCount ?? 0}/{attempt.totalCount} câu
            {attempt.timeSpentSec !== null && ` · Thời gian ${formatDuration(attempt.timeSpentSec)}`}
          </div>
          <div className="row" style={{ marginTop: '.75rem' }}>
            {attempt.exam ? (
              <button className="btn btn-sm btn-primary" onClick={() => navigate(`/exam?exam=${attempt.exam!.slug}`)}>
                Làm đề mới cùng cấu trúc
              </button>
            ) : (
              attempt.chapter && (
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => navigate(attempt.mode === 'exam' ? `/exam?chapter=${attempt.chapter!.slug}` : `/practice/${attempt.chapter!.slug}`)}
                >
                  Làm lượt mới
                </button>
              )
            )}
            <Link to="/progress" className="btn btn-sm">
              Xem tiến độ
            </Link>
          </div>
        </div>
      </section>

      <label className="toggle">
        <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} /> Chỉ hiện câu chưa đúng
      </label>

      {shown.map((q) => (
        <QuestionCard
          key={q.id}
          question={q}
          number={attempt.questions.indexOf(q) + 1}
          value={q.response}
          locked
          showResult
          solutionOpen={false}
        />
      ))}
      {shown.length === 0 && <p className="muted">Bạn làm đúng tất cả các câu 🎉</p>}
    </div>
  );
}
