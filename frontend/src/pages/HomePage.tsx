import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Chapter } from '../api/types';
import { ErrorBox } from '../components/ErrorBox';
import { Spinner } from '../components/Spinner';

export function HomePage() {
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = () => {
    setError(null);
    api.chapters().then((r) => setChapters(r.chapters), setError);
  };
  useEffect(load, []);

  if (error) return <ErrorBox error={error} onRetry={load} />;
  if (!chapters) return <Spinner />;

  return (
    <>
      <section className="hero">
        <h1>Ôn thi Toán 11</h1>
        <p className="muted">
          Luyện theo chương với lời giải từng bước, thi thử có đồng hồ đếm ngược theo cấu trúc mới: trắc nghiệm, đúng/sai 4 ý và trả lời ngắn.
        </p>
        <div className="row">
          <Link to="/exam" className="btn btn-primary">
            Thi thử tổng hợp
          </Link>
          <Link to="/progress" className="btn">
            Xem tiến độ
          </Link>
        </div>
      </section>

      {([1, 2] as const).map((sem) => (
        <section key={sem} className="section">
          <h2>Học kỳ {sem}</h2>
          <div className="grid">
            {chapters
              .filter((c) => c.semester === sem)
              .map((c) => (
                <article key={c.slug} className="card chapter-card">
                  <div className="muted small">Chương {c.orderIndex}</div>
                  <h3>{c.title}</h3>
                  <p className="muted small">{c.description}</p>
                  <div className="chapter-foot">
                    <span className="small muted">{c.questionCount ? `${c.questionCount} câu hỏi` : 'Đang cập nhật'}</span>
                    <div className="row">
                      {c.questionCount > 0 ? (
                        <>
                          <Link to={`/practice/${c.slug}`} className="btn btn-sm btn-primary">
                            Luyện tập
                          </Link>
                          <Link to={`/exam?chapter=${c.slug}`} className="btn btn-sm">
                            Thi thử
                          </Link>
                        </>
                      ) : (
                        <button className="btn btn-sm" disabled>
                          Sắp có
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
