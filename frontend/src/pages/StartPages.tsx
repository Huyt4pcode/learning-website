import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Chapter, Exam } from '../api/types';
import { ErrorBox } from '../components/ErrorBox';
import { Spinner } from '../components/Spinner';

/** /practice/:slug → tạo lượt luyện tập rồi chuyển tới /attempts/:id */
export function PracticeStartPage() {
  const { slug } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<unknown>(null);
  const started = useRef(false); // chặn StrictMode gọi 2 lần → tạo 2 lượt

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const body =
      search.get('source') === 'mistakes'
        ? ({ mode: 'practice', source: 'mistakes' } as const)
        : ({ mode: 'practice', chapterSlug: slug } as const);
    api.createAttempt(body).then((r) => navigate(`/attempts/${r.attempt.id}`, { replace: true }), setError);
  }, [slug, search, navigate]);

  return error ? <ErrorBox error={error} /> : <Spinner label="Đang chuẩn bị câu hỏi…" />;
}

const SEMESTER_LABEL = (s: 1 | 2 | null) => (s ? `Học kì ${s}` : 'Cả năm');

export function ExamSetupPage() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [chapterSlug, setChapterSlug] = useState(search.get('chapter') ?? '');
  const [questionCount, setQuestionCount] = useState(10);
  const [durationMin, setDurationMin] = useState(15);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const autoStarted = useRef(false);

  const start = async (key: string, body: Parameters<typeof api.createAttempt>[0], replace = false) => {
    setBusy(key);
    setError(null);
    try {
      const r = await api.createAttempt(body);
      navigate(`/attempts/${r.attempt.id}`, { replace });
    } catch (err) {
      setError(err);
      setBusy(null);
    }
  };

  useEffect(() => {
    api.chapters().then((r) => setChapters(r.chapters), setError);
    api.exams().then((r) => setExams(r.exams), setError);
  }, []);

  // /exam?exam=<slug> (nút "Làm đề mới cùng cấu trúc") → tạo lượt ngay.
  const examParam = search.get('exam');
  useEffect(() => {
    if (!examParam || autoStarted.current) return;
    autoStarted.current = true;
    void start(examParam, { mode: 'exam', examSlug: examParam }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examParam]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void start('custom', { mode: 'exam', chapterSlug: chapterSlug || undefined, questionCount, durationMin });
  };

  if (examParam && !error) return <Spinner label="Đang tạo đề…" />;
  if ((!chapters || !exams) && !error) return <Spinner />;
  return (
    <>
      <section className="section">
        <h1>Thi thử</h1>
        <p className="muted">
          Đề theo cấu trúc mới: Phần I trắc nghiệm (0,25đ/câu) → Phần II đúng/sai 4 ý (tối đa 1đ/câu) → Phần III trả lời ngắn (0,5đ/câu),
          điểm quy về thang 10. Mỗi lần làm, câu hỏi được rút ngẫu nhiên từ ngân hàng nên đề không lặp lại y hệt.
        </p>
        <ErrorBox error={error} />
        <h2>Đề có sẵn</h2>
        <div className="grid">
          {exams?.map((ex) => (
            <article key={ex.slug} className="card glow-card chapter-card">
              <div className="chapter-index">{SEMESTER_LABEL(ex.semester)}</div>
              <h3>{ex.title}</h3>
              <p className="muted small">{ex.description}</p>
              <div className="chapter-foot">
                <span className="small muted">
                  {ex.mcCount} TN · {ex.tfCount} Đ/S · {ex.saCount} TLN · {ex.durationMin} phút
                </span>
                <button
                  className="btn btn-sm btn-primary"
                  disabled={busy !== null}
                  onClick={() => void start(ex.slug, { mode: 'exam', examSlug: ex.slug })}
                >
                  {busy === ex.slug ? 'Đang tạo…' : 'Làm đề'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <form className="card narrow" onSubmit={submit}>
        <h2>Tự tạo đề</h2>
        <p className="muted small">Chọn phạm vi, số câu và thời gian. Bài làm được lưu liên tục, có thể tiếp tục trên thiết bị khác.</p>
        <label className="field">
          <span className="field-label">Phạm vi</span>
          <select value={chapterSlug} onChange={(e) => setChapterSlug(e.target.value)}>
            <option value="">Tổng hợp tất cả chương</option>
            {chapters
              ?.filter((c) => c.questionCount > 0)
              .map((c) => (
                <option key={c.slug} value={c.slug}>
                  HK{c.semester} · {c.title}
                </option>
              ))}
          </select>
        </label>
        <div className="row row-fields">
          <label className="field">
            <span className="field-label">Số câu</span>
            <input type="number" min={1} max={50} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} />
          </label>
          <label className="field">
            <span className="field-label">Thời gian (phút)</span>
            <input type="number" min={1} max={180} value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} />
          </label>
        </div>
        <button className="btn btn-primary btn-block" disabled={busy !== null}>
          {busy === 'custom' ? 'Đang tạo đề…' : 'Bắt đầu làm bài'}
        </button>
      </form>
    </>
  );
}
