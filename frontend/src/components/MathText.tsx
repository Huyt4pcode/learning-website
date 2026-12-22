import 'katex/dist/katex.min.css';
import { Fragment, useMemo } from 'react';
import { renderTex, splitMath } from '../lib/math';

/**
 * Hiển thị văn bản xen công thức. Công thức được bọc trong vùng có thể cuộn ngang
 * (.math-inline / .math-display) để không làm vỡ layout trên màn hình hẹp.
 */
export function MathText({ text, as: Tag = 'span', className }: { text: string; as?: 'span' | 'div' | 'p'; className?: string }) {
  const segments = useMemo(() => splitMath(text), [text]);
  return (
    <Tag className={['math-text', className].filter(Boolean).join(' ')}>
      {segments.map((s, i) =>
        s.kind === 'text' ? (
          <Fragment key={i}>{s.value}</Fragment>
        ) : (
          <span
            key={i}
            className={s.display ? 'math-display' : 'math-inline'}
            tabIndex={s.display ? 0 : undefined}
            dangerouslySetInnerHTML={{ __html: renderTex(s.value, s.display) }}
          />
        ),
      )}
    </Tag>
  );
}
