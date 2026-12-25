import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { AttemptSummary, ProgressSummary } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { ErrorBox } from '../components/ErrorBox';
import { MathText } from '../components/MathText';
import { Spinner } from '../components/Spinner';
import { TYPE_LABEL } from '../lib/questions';

const fmt = (n: number | null, suffix = '') => (n === null ? '—' : n.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + suffix);
const fmtDate = (s: string) => new Date(s).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export function ProgressPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [history, setHistory] = useState<AttemptSummary[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(() => {
    setError(null);
    Promise.all([api.progress(), api.listAttempts(30)]).then(([s, h]) => {
      setSummary(s);
      setHistory(h.attempts);
    }, setError);
  }, []);
  useEffect(load, [load]);

  if (error) return <ErrorBox error={error} onRetry={load} />;
  if (!summary || !history) return <Spinner />;

  return (
    <>
      <h1>Tiến độ của {user?.displayName}</h1>
      <div className="stats">
        <Stat label="Điểm trung bình" value={fmt(summary.averageScore)} />
        <Stat label="TB thi thử" value={fmt(summary.examAverageScore)} />
        <Stat label="Điểm cao nhất" value={fmt(summary.bestScore)} />
        <Stat label="Tỉ lệ đúng" value={fmt(summary.accuracy, '%')} hint={`${summary.answeredQuestions} câu đã làm`} />
      </div>

      {summary.byChapter.length > 0 && (
        <section className="section">
          <h2>Theo chương</h2>
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Chương</th>
                  <th className="num">Lượt</th>
                  <th className="num">Điểm TB</th>
                </tr>
              </thead>
              <tbody>
                {summary.byChapter.map((c) => (
                  <tr key={c.slug}>
                    <td>{c.title}</td>
                    <td className="num">{c.attempts}</td>
                    <td className="num">
                      <span className="bar" style={{ ['--v' as string]: `${(c.averageScore ?? 0) * 10}%` }}>
                        {fmt(c.averageScore)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2>Câu hay làm sai</h2>
          {summary.frequentlyWrong.length > 0 && (
            <Link to="/practice/mistakes?source=mistakes" className="btn btn-sm btn-primary">
              Luyện lại các câu này
            </Link>
          )}
        </div>
        {summary.frequentlyWrong.length === 0 ? (
          <p className="muted">Chưa có dữ liệu – hãy luyện tập hoặc thi thử.</p>
        ) : (
          <ul className="list">
            {summary.frequentlyWrong.map((w) => (
              <li key={w.questionId} className="card list-item">
                <div className="small muted">
                  {w.chapterTitle} · {TYPE_LABEL[w.type]} · sai {w.wrongCount}/{w.totalCount} lần
                </div>
                <MathText as="div" text={w.content} className="clamp" />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2>Lịch sử làm bài</h2>
        {history.length === 0 ? (
          <p className="muted">
            Chưa có lượt làm nào. <Link to="/">Bắt đầu luyện tập</Link>
          </p>
        ) : (
          <ul className="list">
            {history.map((a) => (
              <li key={a.id}>
                <Link to={`/attempts/${a.id}`} className="card list-item history-item">
                  <div>
                    <div>
                      <span className={`badge badge-${a.mode}`}>{a.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}</span>{' '}
                      {a.examTitle ?? a.chapterTitle ?? (a.mode === 'exam' ? 'Tổng hợp' : 'Câu hay sai')}
                    </div>
                    <div className="small muted">{fmtDate(a.startedAt)}</div>
                  </div>
                  <div className="history-score">
                    {a.submittedAt ? (
                      <>
                        <strong>{fmt(a.score)}</strong>
                        <span className="small muted">
                          {a.correctCount}/{a.totalCount}
                        </span>
                      </>
                    ) : (
                      <span className="badge">Tiếp tục →</span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {hint && <div className="small muted">{hint}</div>}
    </div>
  );
}
