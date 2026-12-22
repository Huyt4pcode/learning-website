import { useEffect, useState } from 'react';

/** Hiệu ứng gõ chữ luân phiên. Trình đọc màn hình nhận bản đầy đủ, phần chạy chữ bị ẩn. */
export function Typewriter({ words, typeMs = 65, deleteMs = 32, holdMs = 1600 }: { words: string[]; typeMs?: number; deleteMs?: number; holdMs?: number }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reduce) return;
    const word = words[i % words.length] ?? '';
    let delay = deleting ? deleteMs : typeMs;
    if (!deleting && text === word) delay = holdMs;
    const id = window.setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === '') {
        setDeleting(false);
        setI((n) => n + 1);
      } else setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
    }, delay);
    return () => window.clearTimeout(id);
  }, [text, deleting, i, words, typeMs, deleteMs, holdMs, reduce]);

  return (
    <span className="typewriter">
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden>
        {reduce ? words[0] : text}
        <span className="typewriter-cursor">|</span>
      </span>
    </span>
  );
}
