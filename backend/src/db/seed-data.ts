import type { QuestionAnswer, QuestionType } from './schema.js';

/** Danh sách chương Toán 11 – chương trình GDPT 2018 (theo thứ tự bộ Kết nối tri thức). */
export const CHAPTERS = [
  { slug: 'ham-so-luong-giac', semester: 1, title: 'Hàm số lượng giác và phương trình lượng giác', description: 'Góc lượng giác, giá trị lượng giác, công thức lượng giác, hàm số và phương trình lượng giác cơ bản.' },
  { slug: 'day-so-cap-so', semester: 1, title: 'Dãy số. Cấp số cộng và cấp số nhân', description: 'Dãy số, dãy số tăng/giảm/bị chặn, cấp số cộng, cấp số nhân.' },
  { slug: 'so-dac-trung-mau-ghep-nhom', semester: 1, title: 'Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm', description: 'Số trung bình, trung vị, tứ phân vị, mốt của mẫu số liệu ghép nhóm.' },
  { slug: 'quan-he-song-song', semester: 1, title: 'Quan hệ song song trong không gian', description: 'Đường thẳng và mặt phẳng, hai đường thẳng song song, đường thẳng song song mặt phẳng, phép chiếu song song.' },
  { slug: 'gioi-han-lien-tuc', semester: 1, title: 'Giới hạn. Hàm số liên tục', description: 'Giới hạn dãy số, giới hạn hàm số, hàm số liên tục.' },
  { slug: 'ham-so-mu-logarit', semester: 2, title: 'Hàm số mũ và hàm số lôgarit', description: 'Phép tính luỹ thừa, lôgarit, hàm số mũ, hàm số lôgarit, phương trình và bất phương trình mũ, lôgarit.' },
  { slug: 'quan-he-vuong-goc', semester: 2, title: 'Quan hệ vuông góc trong không gian', description: 'Hai đường thẳng vuông góc, đường thẳng vuông góc mặt phẳng, góc nhị diện, khoảng cách, thể tích.' },
  { slug: 'xac-suat', semester: 2, title: 'Các quy tắc tính xác suất', description: 'Biến cố hợp, giao, độc lập; công thức cộng, công thức nhân xác suất.' },
  { slug: 'dao-ham', semester: 2, title: 'Đạo hàm', description: 'Định nghĩa, ý nghĩa đạo hàm, quy tắc tính đạo hàm, đạo hàm cấp hai.' },
] as const;

type SeedQuestion = {
  type: QuestionType;
  difficulty: 1 | 2 | 3;
  content: string;
  options: string[] | null;
  answer: QuestionAnswer;
  solutionSteps: string[];
};

const mc = (difficulty: 1 | 2 | 3, content: string, options: string[], index: number, solutionSteps: string[]): SeedQuestion => ({
  type: 'multiple_choice', difficulty, content, options, answer: { index }, solutionSteps,
});
const tf = (difficulty: 1 | 2 | 3, content: string, statements: string[], values: boolean[], solutionSteps: string[]): SeedQuestion => ({
  type: 'true_false', difficulty, content, options: statements, answer: { values }, solutionSteps,
});
const sa = (difficulty: 1 | 2 | 3, content: string, accepted: string[], solutionSteps: string[]): SeedQuestion => ({
  type: 'short_answer', difficulty, content, options: null, answer: { accepted }, solutionSteps,
});

export const QUESTIONS: Record<string, SeedQuestion[]> = {
  'ham-so-luong-giac': [
    mc(1, 'Đổi số đo góc $150^\\circ$ sang radian.', ['$\\dfrac{5\\pi}{6}$', '$\\dfrac{2\\pi}{3}$', '$\\dfrac{3\\pi}{4}$', '$\\dfrac{7\\pi}{6}$'], 0, [
      'Áp dụng $a^\\circ = \\dfrac{a\\pi}{180}$ rad.',
      '$150^\\circ = \\dfrac{150\\pi}{180} = \\dfrac{5\\pi}{6}$.',
    ]),
    mc(1, 'Tập xác định của hàm số $y = \\tan x$ là', ['$\\mathbb{R}\\setminus\\{k\\pi \\mid k\\in\\mathbb{Z}\\}$', '$\\mathbb{R}\\setminus\\left\\{\\dfrac{\\pi}{2}+k\\pi \\mid k\\in\\mathbb{Z}\\right\\}$', '$\\mathbb{R}\\setminus\\{k2\\pi \\mid k\\in\\mathbb{Z}\\}$', '$\\mathbb{R}$'], 1, [
      '$\\tan x = \\dfrac{\\sin x}{\\cos x}$ xác định khi $\\cos x \\ne 0$.',
      '$\\cos x \\ne 0 \\iff x \\ne \\dfrac{\\pi}{2} + k\\pi,\\ k\\in\\mathbb{Z}$.',
    ]),
    mc(1, 'Chu kì tuần hoàn của hàm số $y = \\sin 2x$ là', ['$2\\pi$', '$\\pi$', '$\\dfrac{\\pi}{2}$', '$4\\pi$'], 1, [
      'Hàm $y=\\sin(ax)$ với $a\\ne0$ có chu kì $T = \\dfrac{2\\pi}{|a|}$.',
      'Với $a = 2$: $T = \\dfrac{2\\pi}{2} = \\pi$.',
    ]),
    mc(2, 'Nghiệm của phương trình $\\cos x = \\dfrac{1}{2}$ là', ['$x = \\pm\\dfrac{\\pi}{6} + k2\\pi$', '$x = \\pm\\dfrac{\\pi}{3} + k2\\pi$', '$x = \\dfrac{\\pi}{3} + k\\pi$', '$x = \\pm\\dfrac{2\\pi}{3} + k2\\pi$'], 1, [
      'Ta có $\\dfrac{1}{2} = \\cos\\dfrac{\\pi}{3}$.',
      '$\\cos x = \\cos\\alpha \\iff x = \\pm\\alpha + k2\\pi$.',
      'Vậy $x = \\pm\\dfrac{\\pi}{3} + k2\\pi,\\ k\\in\\mathbb{Z}$.',
    ]),
    tf(2, 'Cho $\\sin\\alpha = \\dfrac{3}{5}$ với $\\dfrac{\\pi}{2} < \\alpha < \\pi$. Xét tính đúng sai của các mệnh đề sau:', [
      '$\\cos\\alpha = \\dfrac{4}{5}$',
      '$\\tan\\alpha = -\\dfrac{3}{4}$',
      '$\\sin 2\\alpha = -\\dfrac{24}{25}$',
      '$\\cos 2\\alpha = \\dfrac{7}{25}$',
    ], [false, true, true, true], [
      '$\\cos^2\\alpha = 1 - \\sin^2\\alpha = 1 - \\dfrac{9}{25} = \\dfrac{16}{25}$. Vì $\\dfrac{\\pi}{2}<\\alpha<\\pi$ nên $\\cos\\alpha<0$, suy ra $\\cos\\alpha = -\\dfrac{4}{5}$ ⇒ a) Sai.',
      '$\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = \\dfrac{3/5}{-4/5} = -\\dfrac{3}{4}$ ⇒ b) Đúng.',
      '$\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha = 2\\cdot\\dfrac{3}{5}\\cdot\\left(-\\dfrac{4}{5}\\right) = -\\dfrac{24}{25}$ ⇒ c) Đúng.',
      '$\\cos 2\\alpha = 1 - 2\\sin^2\\alpha = 1 - \\dfrac{18}{25} = \\dfrac{7}{25}$ ⇒ d) Đúng.',
    ]),
    tf(1, 'Xét hàm số $y = \\cos x$. Các mệnh đề sau đúng hay sai?', [
      'Hàm số $y=\\cos x$ là hàm số chẵn.',
      'Tập giá trị của hàm số là $[-1;1]$.',
      'Hàm số đồng biến trên khoảng $(0;\\pi)$.',
      'Hàm số tuần hoàn với chu kì $\\pi$.',
    ], [true, true, false, false], [
      '$\\cos(-x) = \\cos x$ với mọi $x$ nên hàm số chẵn ⇒ a) Đúng.',
      '$-1 \\le \\cos x \\le 1$ và đạt mọi giá trị trong $[-1;1]$ ⇒ b) Đúng.',
      'Trên $(0;\\pi)$, $\\cos x$ giảm từ $1$ xuống $-1$ nên hàm số nghịch biến ⇒ c) Sai.',
      'Chu kì của $y=\\cos x$ là $2\\pi$ ⇒ d) Sai.',
    ]),
    sa(1, 'Phương trình $\\sin x = 0$ có bao nhiêu nghiệm thuộc đoạn $[0; 2\\pi]$?', ['3'], [
      '$\\sin x = 0 \\iff x = k\\pi,\\ k\\in\\mathbb{Z}$.',
      '$0 \\le k\\pi \\le 2\\pi \\iff 0 \\le k \\le 2$, nên $k\\in\\{0;1;2\\}$.',
      'Các nghiệm: $0;\\ \\pi;\\ 2\\pi$ ⇒ có $3$ nghiệm.',
    ]),
    sa(2, 'Tìm giá trị lớn nhất của hàm số $y = 3\\sin x + 4\\cos x$.', ['5'], [
      'Với $y = a\\sin x + b\\cos x$ ta có $-\\sqrt{a^2+b^2} \\le y \\le \\sqrt{a^2+b^2}$.',
      '$\\sqrt{3^2+4^2} = 5$, dấu bằng xảy ra khi $\\sin x = \\dfrac{3}{5},\\ \\cos x = \\dfrac{4}{5}$.',
      'Vậy giá trị lớn nhất là $5$.',
    ]),
    sa(2, 'Tính giá trị biểu thức $P = \\sin\\dfrac{\\pi}{12}\\cos\\dfrac{\\pi}{12}$ (viết dưới dạng số thập phân).', ['0.25', '1/4'], [
      'Dùng công thức nhân đôi: $\\sin a\\cos a = \\dfrac{1}{2}\\sin 2a$.',
      '$P = \\dfrac{1}{2}\\sin\\dfrac{\\pi}{6} = \\dfrac{1}{2}\\cdot\\dfrac{1}{2} = \\dfrac{1}{4} = 0{,}25$.',
    ]),
  ],
  'day-so-cap-so': [
    mc(1, 'Cho cấp số cộng $(u_n)$ có $u_1 = 2$ và công sai $d = 3$. Số hạng $u_{10}$ bằng', ['$32$', '$29$', '$30$', '$27$'], 1, [
      'Số hạng tổng quát: $u_n = u_1 + (n-1)d$.',
      '$u_{10} = 2 + 9\\cdot 3 = 29$.',
    ]),
    mc(1, 'Cho cấp số nhân $(u_n)$ có $u_1 = 3$ và công bội $q = 2$. Số hạng $u_5$ bằng', ['$96$', '$24$', '$48$', '$30$'], 2, [
      'Số hạng tổng quát: $u_n = u_1\\cdot q^{n-1}$.',
      '$u_5 = 3\\cdot 2^4 = 48$.',
    ]),
    mc(1, 'Dãy số nào sau đây là dãy số tăng?', ['$u_n = \\dfrac{1}{n}$', '$u_n = (-1)^n$', '$u_n = -n^2$', '$u_n = 2n + 1$'], 3, [
      'Xét $u_n = 2n+1$: $u_{n+1} - u_n = 2 > 0$ với mọi $n\\ge1$ nên dãy tăng.',
      'Các dãy còn lại: $\\dfrac{1}{n}$ và $-n^2$ giảm; $(-1)^n$ không tăng không giảm.',
    ]),
    mc(2, 'Tổng $10$ số hạng đầu của cấp số cộng có $u_1 = 1$, $d = 2$ là', ['$100$', '$110$', '$90$', '$19$'], 0, [
      '$S_n = \\dfrac{n\\,[2u_1 + (n-1)d]}{2}$.',
      '$S_{10} = \\dfrac{10\\,(2 + 9\\cdot 2)}{2} = 5\\cdot 20 = 100$.',
    ]),
    tf(2, 'Cho cấp số nhân $(u_n)$ có $u_1 = 2$ và công bội $q = -3$. Xét tính đúng sai:', [
      '$u_2 = -6$',
      '$u_4 = 54$',
      'Tổng ba số hạng đầu $S_3 = 14$',
      '$(u_n)$ là dãy số tăng',
    ], [true, false, true, false], [
      '$u_2 = u_1 q = 2\\cdot(-3) = -6$ ⇒ a) Đúng.',
      '$u_4 = u_1 q^3 = 2\\cdot(-27) = -54 \\ne 54$ ⇒ b) Sai.',
      '$u_3 = 18$, $S_3 = 2 - 6 + 18 = 14$ ⇒ c) Đúng.',
      'Các số hạng đổi dấu liên tục ($2; -6; 18; -54;\\dots$) nên dãy không tăng ⇒ d) Sai.',
    ]),
    tf(3, 'Cho dãy số $(u_n)$ với $u_n = n^2 - 4n$. Xét tính đúng sai:', [
      '$u_1 = -3$',
      '$u_{n+1} - u_n = 2n - 3$ với mọi $n \\ge 1$',
      '$(u_n)$ là dãy số tăng',
      '$u_n \\ge -4$ với mọi $n \\ge 1$',
    ], [true, true, false, true], [
      '$u_1 = 1 - 4 = -3$ ⇒ a) Đúng.',
      '$u_{n+1} - u_n = (n+1)^2 - 4(n+1) - n^2 + 4n = 2n - 3$ ⇒ b) Đúng.',
      'Với $n = 1$: $u_2 - u_1 = -1 < 0$ nên dãy không tăng ⇒ c) Sai.',
      '$u_n = (n-2)^2 - 4 \\ge -4$, dấu bằng khi $n = 2$ ⇒ d) Đúng.',
    ]),
    sa(1, 'Tìm số thực $x$ để ba số $x;\\ 6;\\ 18$ theo thứ tự lập thành một cấp số nhân.', ['2'], [
      'Ba số $a, b, c$ lập cấp số nhân $\\iff b^2 = ac$.',
      '$36 = 18x \\iff x = 2$.',
    ]),
    sa(2, 'Cho cấp số cộng $(u_n)$ có $u_3 = 7$ và $u_7 = 19$. Tính $u_{10}$.', ['28'], [
      '$u_7 - u_3 = 4d = 12 \\Rightarrow d = 3$.',
      '$u_1 = u_3 - 2d = 7 - 6 = 1$.',
      '$u_{10} = u_1 + 9d = 1 + 27 = 28$.',
    ]),
    sa(1, 'Tính tổng $6$ số hạng đầu của cấp số nhân có $u_1 = 1$ và $q = 2$.', ['63'], [
      '$S_n = u_1\\cdot\\dfrac{q^n - 1}{q - 1}$.',
      '$S_6 = \\dfrac{2^6 - 1}{2 - 1} = 63$.',
    ]),
  ],
};
