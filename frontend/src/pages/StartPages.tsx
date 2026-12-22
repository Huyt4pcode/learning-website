import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Chapter } from '../api/types';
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

export function ExamSetupPage() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [chapterSlug, setChapterSlug] = useState(search.get('chapter') ?? '');
  const [questionCount, setQuestionCount] = useState(10);
  const [durationMin, setDurationMin] = useState(15);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api.chapters().then((r) => setChapters(r.chapters), setError);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api.createAttempt({ mode: 'exam', chapterSlug: chapterSlug || undefined, questionCount, durationMin });
      navigate(`/attempts/${r.attempt.id}`);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  if (!chapters && !error) return <Spinner />;
  return (
    <form className="card narrow" onSubmit={submit}>
      <h1>Thi thử</h1>
      <p className="muted small">
        Đề được sắp theo cấu trúc: Phần I trắc nghiệm (0,25đ/câu) → Phần II đúng/sai 4 ý (tối đa 1đ/câu) → Phần III trả lời ngắn (0,5đ/câu).
        Điểm quy về thang 10. Bài làm được lưu liên tục – có thể tiếp tục trên thiết bị khác.
      </p>
      <ErrorBox error={error} />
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
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? 'Đang tạo đề…' : 'Bắt đầu làm bài'}
      </button>
    </form>
  );
}
