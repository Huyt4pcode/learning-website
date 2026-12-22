import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AiOutlineCheckSquare, AiOutlineEdit, AiOutlineFieldTime, AiOutlineOrderedList, AiOutlineReload, AiOutlineSync } from 'react-icons/ai';
import { api } from '../api/client';
import type { Chapter } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { ErrorBox } from '../components/ErrorBox';
import { HeroArt } from '../components/HeroArt';
import { Spinner } from '../components/Spinner';
import { Typewriter } from '../components/Typewriter';

const TAGLINES = ['Luyện tập theo từng chương', 'Thi thử có đồng hồ đếm ngược', 'Lời giải chi tiết từng bước', 'Đồng bộ tiến độ mọi thiết bị'];

export function HomePage() {
  const { user } = useAuth();
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = () => {
    setError(null);
    api.chapters().then((r) => setChapters(r.chapters), setError);
  };
  useEffect(load, []);

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="hero-hello">
            {user ? `Chào ${user.displayName}!` : 'Xin chào!'}{' '}
            <span className="wave" role="img" aria-label="vẫy tay">
              👋🏻
            </span>
          </p>
          <h1 className="hero-title">
            Cùng chinh phục <strong className="accent">TOÁN 11</strong>
          </h1>
          <p className="hero-type">
            <Typewriter words={TAGLINES} />
          </p>
          <div className="row hero-cta">
            <a href="#chapters" className="btn btn-primary">
              Bắt đầu luyện tập
            </a>
            <Link to="/exam" className="btn btn-outline">
              <AiOutlineFieldTime aria-hidden /> Thi thử ngay
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <HeroArt />
        </div>
      </section>

      <section className="section intro">
        <h2 className="section-title">
          Ôn tập đúng <span className="accent">cấu trúc đề mới</span>
        </h2>
        <p className="intro-body">
          Bám sát chương trình <span className="accent">GDPT 2018</span>: mỗi đề gồm ba phần như đề thi chính thức. Bài làm được{' '}
          <span className="accent">lưu tự động</span> lên máy chủ, nên bạn có thể bắt đầu trên điện thoại và làm tiếp trên máy tính.
        </p>
        <ul className="pills">
          <li className="pill">
            <AiOutlineOrderedList aria-hidden /> Trắc nghiệm 4 đáp án
          </li>
          <li className="pill">
            <AiOutlineCheckSquare aria-hidden /> Đúng/Sai 4 ý
          </li>
          <li className="pill">
            <AiOutlineEdit aria-hidden /> Trả lời ngắn
          </li>
          <li className="pill">
            <AiOutlineSync aria-hidden /> Đồng bộ đa thiết bị
          </li>
          <li className="pill">
            <AiOutlineReload aria-hidden /> Luyện lại câu sai
          </li>
        </ul>
      </section>

      <section id="chapters" className="section anchor">
        {error ? (
          <ErrorBox error={error} onRetry={load} />
        ) : !chapters ? (
          <Spinner />
        ) : (
          ([1, 2] as const).map((sem) => (
            <div key={sem} className="semester">
              <h2 className="section-title">
                Học kỳ <span className="accent">{sem}</span>
              </h2>
              <div className="grid">
                {chapters
                  .filter((c) => c.semester === sem)
                  .map((c) => (
                    <article key={c.slug} className="card glow-card chapter-card">
                      <div className="chapter-index">Chương {c.orderIndex}</div>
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
                              <Link to={`/exam?chapter=${c.slug}`} className="btn btn-sm btn-outline">
                                Thi thử
                              </Link>
                            </>
                          ) : (
                            <button className="btn btn-sm btn-outline" disabled>
                              Sắp có
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          ))
        )}
      </section>

      <section className="section cta-block">
        <h2 className="section-title">
          Sẵn sàng <span className="accent">thử sức</span>?
        </h2>
        <p className="muted">Làm một đề tổng hợp có giờ, xem điểm theo thang 10 và lời giải ngay sau khi nộp.</p>
        <Link to={user ? '/exam' : '/register'} className="btn btn-primary">
          {user ? 'Tạo đề thi thử' : 'Tạo tài khoản miễn phí'}
        </Link>
      </section>
    </>
  );
}
