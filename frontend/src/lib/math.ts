import katex from 'katex';

export type Segment = { kind: 'text'; value: string } | { kind: 'math'; value: string; display: boolean };

// $$...$$ (display) hoặc $...$ (inline). "\$" để viết ký hiệu đô-la thường.
const MATH_RE = /\$\$([\s\S]+?)\$\$|(?<!\\)\$([^$\n]+?)\$/g;

export function splitMath(input: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of input.matchAll(MATH_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: 'text', value: input.slice(last, idx).replace(/\\\$/g, '$') });
    out.push(m[1] !== undefined ? { kind: 'math', value: m[1], display: true } : { kind: 'math', value: m[2] ?? '', display: false });
    last = idx + m[0].length;
  }
  if (last < input.length) out.push({ kind: 'text', value: input.slice(last).replace(/\\\$/g, '$') });
  return out;
}

const cache = new Map<string, string>();

/** KaTeX tự escape nội dung; trust:false chặn \href, \htmlClass… */
export function renderTex(tex: string, display: boolean): string {
  const key = (display ? 'D:' : 'I:') + tex;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false, output: 'htmlAndMathml' });
    if (cache.size > 2000) cache.clear();
    cache.set(key, html);
  }
  return html;
}
