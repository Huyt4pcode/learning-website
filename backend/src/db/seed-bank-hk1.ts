import { freqTable, mc, sa, tf, type SeedQuestion } from './seed-helpers.js';

/* Ba bảng số liệu ghép nhóm dùng chung cho chương 3. */
const T_A = freqTable('Chiều cao (cm)', ['[150;155)', '[155;160)', '[160;165)', '[165;170)', '[170;175)'], 'Số học sinh', [5, 10, 20, 10, 5]);
const T_B = freqTable('Điểm', ['[0;2)', '[2;4)', '[4;6)', '[6;8)', '[8;10]'], 'Số học sinh', [2, 6, 15, 12, 5]);
const T_C = freqTable('Giờ tự học/tuần', ['[0;5)', '[5;10)', '[10;15)', '[15;20)', '[20;25)'], 'Số học sinh', [4, 10, 16, 6, 4]);
const A_INTRO = `Chiều cao của $50$ học sinh lớp 11A được cho trong bảng sau:\n${T_A}\n`;
const B_INTRO = `Điểm kiểm tra của $40$ học sinh được cho trong bảng sau:\n${T_B}\n`;
const C_INTRO = `Thời gian tự học mỗi tuần của $40$ học sinh được cho trong bảng sau:\n${T_C}\n`;

export const HK1_BANK: Record<string, SeedQuestion[]> = {
  'so-dac-trung-mau-ghep-nhom': [
    mc(1, 'Trong mẫu số liệu ghép nhóm, giá trị đại diện của nhóm $[a;b)$ là', ['$b - a$', '$\\dfrac{a+b}{2}$', '$a + b$', '$\\dfrac{b-a}{2}$'], 1, [
      'Giá trị đại diện của một nhóm là trung điểm của nhóm đó.',
      'Với nhóm $[a;b)$, giá trị đại diện là $\\dfrac{a+b}{2}$.',
    ]),
    mc(1, `${A_INTRO}Nhóm chứa trung vị của mẫu số liệu là`, ['$[155;160)$', '$[160;165)$', '$[165;170)$', '$[150;155)$'], 1, [
      'Cỡ mẫu $n = 50$, trung vị là giá trị ở vị trí $\\dfrac{n}{2} = 25$.',
      'Tần số tích luỹ: $5;\\ 15;\\ 35;\\dots$ Vị trí thứ $25$ nằm trong nhóm $[160;165)$.',
    ]),
    mc(1, `${B_INTRO}Nhóm chứa mốt của mẫu số liệu là`, ['$[2;4)$', '$[6;8)$', '$[4;6)$', '$[8;10]$'], 2, [
      'Nhóm chứa mốt là nhóm có tần số lớn nhất.',
      'Tần số lớn nhất là $15$, ứng với nhóm $[4;6)$.',
    ]),
    mc(2, `${A_INTRO}Số trung bình của mẫu số liệu là`, ['$160$', '$162{,}5$', '$165$', '$163$'], 1, [
      'Giá trị đại diện các nhóm: $152{,}5;\\ 157{,}5;\\ 162{,}5;\\ 167{,}5;\\ 172{,}5$.',
      '$\\bar{x} = \\dfrac{5\\cdot152{,}5 + 10\\cdot157{,}5 + 20\\cdot162{,}5 + 10\\cdot167{,}5 + 5\\cdot172{,}5}{50} = \\dfrac{8125}{50} = 162{,}5$.',
    ]),
    mc(2, `${C_INTRO}Tứ phân vị thứ nhất $Q_1$ của mẫu số liệu là`, ['$7{,}5$', '$10$', '$6$', '$8$'], 3, [
      '$n = 40$, $Q_1$ ở vị trí $\\dfrac{n}{4} = 10$. Tần số tích luỹ: $4;\\ 14;\\dots$ nên $Q_1$ thuộc nhóm $[5;10)$.',
      '$Q_1 = 5 + \\dfrac{10 - 4}{10}\\cdot 5 = 5 + 3 = 8$.',
    ]),
    mc(2, `${B_INTRO}Mốt của mẫu số liệu là`, ['$5{,}5$', '$5$', '$6$', '$5{,}6$'], 0, [
      'Nhóm chứa mốt $[4;6)$: $u_m = 4$, $h = 2$, $n_m = 15$, $n_{m-1} = 6$, $n_{m+1} = 12$.',
      '$M_o = u_m + \\dfrac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}\\cdot h = 4 + \\dfrac{9}{9 + 3}\\cdot 2 = 5{,}5$.',
    ]),
    tf(2, `${C_INTRO}Xét tính đúng sai của các mệnh đề sau:`, [
      'Cỡ mẫu $n = 40$.',
      'Số trung bình của mẫu số liệu bằng $12$.',
      'Trung vị thuộc nhóm $[5;10)$.',
      'Tứ phân vị thứ ba $Q_3 = 15$.',
    ], [true, true, false, true], [
      '$n = 4 + 10 + 16 + 6 + 4 = 40$ ⇒ a) Đúng.',
      '$\\bar{x} = \\dfrac{4\\cdot2{,}5 + 10\\cdot7{,}5 + 16\\cdot12{,}5 + 6\\cdot17{,}5 + 4\\cdot22{,}5}{40} = \\dfrac{480}{40} = 12$ ⇒ b) Đúng.',
      'Trung vị ở vị trí $20$; tần số tích luỹ $4;\\ 14;\\ 30$ nên trung vị thuộc $[10;15)$ ⇒ c) Sai.',
      '$Q_3$ ở vị trí $30$, thuộc nhóm $[10;15)$: $Q_3 = 10 + \\dfrac{30 - 14}{16}\\cdot5 = 15$ ⇒ d) Đúng.',
    ]),
    tf(2, `${B_INTRO}Xét tính đúng sai của các mệnh đề sau:`, [
      'Giá trị đại diện của nhóm $[6;8)$ là $7$.',
      'Số trung bình của mẫu số liệu bằng $5{,}6$.',
      'Mốt của mẫu số liệu bằng $6$.',
      'Tứ phân vị thứ nhất thuộc nhóm $[2;4)$.',
    ], [true, true, false, false], [
      '$\\dfrac{6 + 8}{2} = 7$ ⇒ a) Đúng.',
      '$\\bar{x} = \\dfrac{2\\cdot1 + 6\\cdot3 + 15\\cdot5 + 12\\cdot7 + 5\\cdot9}{40} = \\dfrac{224}{40} = 5{,}6$ ⇒ b) Đúng.',
      '$M_o = 4 + \\dfrac{15-6}{(15-6)+(15-12)}\\cdot2 = 5{,}5 \\ne 6$ ⇒ c) Sai.',
      '$Q_1$ ở vị trí $10$; tần số tích luỹ $2;\\ 8;\\ 23$ nên $Q_1$ thuộc $[4;6)$ ⇒ d) Sai.',
    ]),
    sa(2, `${A_INTRO}Tính tứ phân vị thứ ba $Q_3$ của mẫu số liệu (làm tròn đến hàng phần trăm).`, ['166.25'], [
      '$Q_3$ ở vị trí $\\dfrac{3n}{4} = 37{,}5$. Tần số tích luỹ: $5;\\ 15;\\ 35;\\ 45$ nên $Q_3$ thuộc $[165;170)$.',
      '$Q_3 = 165 + \\dfrac{37{,}5 - 35}{10}\\cdot5 = 166{,}25$.',
    ]),
    sa(2, `${B_INTRO}Tính trung vị của mẫu số liệu (viết dưới dạng số thập phân).`, ['5.6'], [
      'Trung vị ở vị trí $20$; tần số tích luỹ $2;\\ 8;\\ 23$ nên trung vị thuộc $[4;6)$.',
      '$M_e = 4 + \\dfrac{20 - 8}{15}\\cdot2 = 4 + 1{,}6 = 5{,}6$.',
    ]),
    sa(2, `${C_INTRO}Tính mốt của mẫu số liệu (làm tròn đến hàng phần trăm).`, ['11.88'], [
      'Nhóm chứa mốt $[10;15)$: $n_m = 16$, $n_{m-1} = 10$, $n_{m+1} = 6$, $h = 5$.',
      '$M_o = 10 + \\dfrac{16 - 10}{(16-10) + (16-6)}\\cdot5 = 10 + \\dfrac{30}{16} = 11{,}875 \\approx 11{,}88$.',
    ]),
    sa(3, `${B_INTRO}Tính tứ phân vị thứ ba $Q_3$ của mẫu số liệu (làm tròn đến hàng phần trăm).`, ['7.17'], [
      '$Q_3$ ở vị trí $30$; tần số tích luỹ $2;\\ 8;\\ 23;\\ 35$ nên $Q_3$ thuộc $[6;8)$.',
      '$Q_3 = 6 + \\dfrac{30 - 23}{12}\\cdot2 = 6 + \\dfrac{7}{6} \\approx 7{,}17$.',
    ]),
  ],

  'quan-he-song-song': [
    mc(1, 'Trong không gian, hai đường thẳng không có điểm chung và không cùng nằm trong một mặt phẳng được gọi là hai đường thẳng', ['song song', 'cắt nhau', 'chéo nhau', 'trùng nhau'], 2, [
      'Hai đường thẳng song song thì đồng phẳng và không có điểm chung.',
      'Hai đường thẳng không đồng phẳng được gọi là chéo nhau.',
    ]),
    mc(1, 'Một mặt phẳng được xác định duy nhất nếu biết', ['ba điểm phân biệt', 'ba điểm không thẳng hàng', 'hai điểm phân biệt', 'bốn điểm phân biệt'], 1, [
      'Qua ba điểm thẳng hàng có vô số mặt phẳng.',
      'Qua ba điểm không thẳng hàng có đúng một mặt phẳng.',
    ]),
    mc(2, 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ là đường thẳng đi qua $S$ và', ['song song với $AB$', 'đi qua giao điểm của $AC$ và $BD$', 'song song với $AD$', 'đi qua điểm $A$'], 0, [
      '$S$ là điểm chung của hai mặt phẳng.',
      '$AB \\subset (SAB)$, $CD \\subset (SCD)$ và $AB \\parallel CD$.',
      'Theo định lí về giao tuyến, giao tuyến đi qua $S$ và song song với $AB$ (và $CD$).',
    ]),
    mc(1, 'Cho hình chóp $S.ABCD$ có đáy là hình bình hành tâm $O$. Giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$ là', ['$SA$', '$AC$', '$SO$', '$BD$'], 2, [
      '$S$ là một điểm chung.',
      '$O = AC \\cap BD$ nên $O \\in (SAC)$ và $O \\in (SBD)$.',
      'Vậy giao tuyến là $SO$.',
    ]),
    mc(2, 'Cho tứ diện $ABCD$; $M, N$ lần lượt là trung điểm của $AB, AC$. Đường thẳng $MN$ song song với mặt phẳng', ['$(ABD)$', '$(ACD)$', '$(BCD)$', '$(ABC)$'], 2, [
      '$MN$ là đường trung bình của tam giác $ABC$ nên $MN \\parallel BC$.',
      '$BC \\subset (BCD)$ và $MN \\not\\subset (BCD)$ nên $MN \\parallel (BCD)$.',
    ]),
    mc(2, 'Qua phép chiếu song song, tính chất nào sau đây KHÔNG được bảo toàn?', ['Tính thẳng hàng của ba điểm', 'Tính song song của hai đường thẳng', 'Tỉ số độ dài hai đoạn thẳng cùng nằm trên một đường thẳng', 'Độ lớn góc giữa hai đường thẳng'], 3, [
      'Phép chiếu song song bảo toàn tính thẳng hàng, tính song song và tỉ số độ dài các đoạn thẳng song song hoặc cùng nằm trên một đường thẳng.',
      'Độ lớn góc có thể thay đổi (ví dụ góc vuông có thể thành góc nhọn).',
    ]),
    tf(2, 'Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm của $SA, SC$. Xét tính đúng sai:', [
      '$MN \\parallel AC$.',
      '$MN \\parallel (ABCD)$.',
      'Giao tuyến của $(SAD)$ và $(SBC)$ là đường thẳng qua $S$ song song với $AB$.',
      '$OM \\parallel SC$.',
    ], [true, true, false, true], [
      '$MN$ là đường trung bình của tam giác $SAC$ ⇒ a) Đúng.',
      '$MN \\parallel AC \\subset (ABCD)$ và $MN$ không nằm trong $(ABCD)$ ⇒ b) Đúng.',
      '$AD \\parallel BC$ nên giao tuyến qua $S$ song song với $AD$, không song song với $AB$ ⇒ c) Sai.',
      '$O, M$ là trung điểm $AC, SA$ nên $OM$ là đường trung bình của tam giác $ASC$ ⇒ d) Đúng.',
    ]),
    tf(1, "Cho hình lăng trụ tam giác $ABC.A'B'C'$. Xét tính đúng sai:", [
      "$(ABC) \\parallel (A'B'C')$.",
      "Các cạnh bên $AA', BB', CC'$ song song và bằng nhau.",
      'Các mặt bên luôn là hình chữ nhật.',
      "Đường thẳng $AB'$ song song với mặt phẳng $(ABC)$.",
    ], [true, true, false, false], [
      'Hai đáy của hình lăng trụ nằm trên hai mặt phẳng song song ⇒ a) Đúng.',
      'Đây là tính chất của hình lăng trụ ⇒ b) Đúng.',
      'Các mặt bên là hình bình hành; chỉ lăng trụ đứng mới có mặt bên là hình chữ nhật ⇒ c) Sai.',
      "$AB'$ cắt $(ABC)$ tại $A$ ⇒ d) Sai.",
    ]),
    sa(1, 'Cho tứ diện $ABCD$ có $BC = 8$. Gọi $M, N$ lần lượt là trung điểm của $AB, AC$. Tính độ dài $MN$.', ['4'], [
      '$MN$ là đường trung bình của tam giác $ABC$.',
      '$MN = \\dfrac{BC}{2} = 4$.',
    ]),
    sa(2, 'Cho hình chóp $S.ABCD$ có đáy là hình bình hành, $AB = 6$. Mặt phẳng $(\\alpha)$ đi qua trung điểm $M$ của $SA$ và song song với $(ABCD)$ cắt $SB$ tại $N$. Tính $MN$.', ['3'], [
      '$(\\alpha) \\parallel (ABCD)$ nên $(\\alpha)$ cắt $(SAB)$ theo giao tuyến $MN \\parallel AB$.',
      '$M$ là trung điểm $SA$ nên $N$ là trung điểm $SB$, do đó $MN = \\dfrac{AB}{2} = 3$.',
    ]),
    sa(3, 'Cho tứ diện $ABCD$, $G$ là trọng tâm tam giác $ABC$. Mặt phẳng qua $G$ song song với $(BCD)$ cắt $AB$ tại $E$. Tính tỉ số $\\dfrac{AE}{AB}$ (làm tròn đến hàng phần trăm).', ['0.67', '2/3'], [
      'Gọi $I$ là trung điểm $BC$, khi đó $\\dfrac{AG}{AI} = \\dfrac{2}{3}$.',
      'Mặt phẳng qua $G$ song song $(BCD)$ cắt $(ABI)$ theo đường thẳng qua $G$ song song $BI$, cắt $AB$ tại $E$.',
      'Theo định lí Thalès: $\\dfrac{AE}{AB} = \\dfrac{AG}{AI} = \\dfrac{2}{3} \\approx 0{,}67$.',
    ]),
    sa(1, 'Hình chóp tứ giác $S.ABCD$ có bao nhiêu cạnh?', ['8'], [
      'Đáy $ABCD$ có $4$ cạnh đáy.',
      'Có $4$ cạnh bên $SA, SB, SC, SD$. Tổng cộng $8$ cạnh.',
    ]),
  ],

  'gioi-han-lien-tuc': [
    mc(1, '$\\lim \\dfrac{2n+1}{n+3}$ bằng', ['$\\dfrac{1}{3}$', '$2$', '$1$', '$0$'], 1, [
      'Chia cả tử và mẫu cho $n$: $\\dfrac{2 + \\frac{1}{n}}{1 + \\frac{3}{n}}$.',
      'Khi $n \\to +\\infty$: $\\dfrac{1}{n} \\to 0$, nên giới hạn bằng $\\dfrac{2}{1} = 2$.',
    ]),
    mc(2, '$\\lim\\limits_{x\\to1}\\dfrac{x^2-1}{x-1}$ bằng', ['$0$', '$1$', '$2$', '$+\\infty$'], 2, [
      '$\\dfrac{x^2-1}{x-1} = \\dfrac{(x-1)(x+1)}{x-1} = x + 1$ với $x \\ne 1$.',
      '$\\lim\\limits_{x\\to1}(x+1) = 2$.',
    ]),
    mc(2, '$\\lim\\limits_{x\\to+\\infty}\\dfrac{3x^2-x}{x^2+1}$ bằng', ['$3$', '$-1$', '$0$', '$+\\infty$'], 0, [
      'Chia tử và mẫu cho $x^2$: $\\dfrac{3 - \\frac{1}{x}}{1 + \\frac{1}{x^2}}$.',
      'Khi $x \\to +\\infty$ giới hạn bằng $3$.',
    ]),
    mc(1, 'Tổng của cấp số nhân lùi vô hạn $1 + \\dfrac{1}{2} + \\dfrac{1}{4} + \\dots$ bằng', ['$1$', '$\\dfrac{3}{2}$', '$+\\infty$', '$2$'], 3, [
      'Cấp số nhân lùi vô hạn có $u_1 = 1$, $q = \\dfrac{1}{2}$.',
      '$S = \\dfrac{u_1}{1-q} = \\dfrac{1}{1 - \\frac{1}{2}} = 2$.',
    ]),
    mc(2, '$\\lim\\limits_{x\\to3^-}\\dfrac{1}{x-3}$ bằng', ['$+\\infty$', '$-\\infty$', '$0$', '$\\dfrac{1}{3}$'], 1, [
      'Khi $x \\to 3^-$ thì $x - 3 \\to 0$ và $x - 3 < 0$.',
      'Do đó $\\dfrac{1}{x-3} \\to -\\infty$.',
    ]),
    mc(1, 'Hàm số nào sau đây liên tục trên $\\mathbb{R}$?', ['$y = x^3 - 2x + 1$', '$y = \\dfrac{1}{x}$', '$y = \\tan x$', '$y = \\sqrt{x}$'], 0, [
      'Hàm đa thức liên tục trên $\\mathbb{R}$.',
      '$\\dfrac{1}{x}$ không xác định tại $0$; $\\tan x$ không xác định tại $\\dfrac{\\pi}{2} + k\\pi$; $\\sqrt{x}$ chỉ xác định khi $x \\ge 0$.',
    ]),
    tf(2, 'Cho hàm số $$f(x) = \\begin{cases} \\dfrac{x^2 - 4}{x - 2} & \\text{khi } x \\ne 2 \\\\ m & \\text{khi } x = 2 \\end{cases}$$ Xét tính đúng sai:', [
      '$\\lim\\limits_{x\\to2} f(x) = 4$.',
      'Với $m = 2$, hàm số liên tục tại $x = 2$.',
      'Hàm số liên tục tại $x = 2$ khi và chỉ khi $m = 4$.',
      'Hàm số liên tục trên khoảng $(2;+\\infty)$ với mọi $m$.',
    ], [true, false, true, true], [
      'Với $x \\ne 2$: $f(x) = x + 2$, nên $\\lim\\limits_{x\\to2} f(x) = 4$ ⇒ a) Đúng.',
      'Liên tục tại $2$ $\\iff f(2) = \\lim\\limits_{x\\to2} f(x) \\iff m = 4$ ⇒ b) Sai, c) Đúng.',
      'Trên $(2;+\\infty)$, $f(x) = x + 2$ là hàm đa thức nên liên tục, không phụ thuộc $m$ ⇒ d) Đúng.',
    ]),
    tf(2, 'Xét tính đúng sai của các mệnh đề sau:', [
      '$\\lim \\dfrac{1}{n^2} = 0$.',
      '$\\lim (n^2 - n) = -\\infty$.',
      '$\\lim\\limits_{x\\to-\\infty}(x^3 + 1) = -\\infty$.',
      '$\\lim\\limits_{x\\to0}\\dfrac{|x|}{x} = 1$.',
    ], [true, false, true, false], [
      '$n^2 \\to +\\infty$ nên $\\dfrac{1}{n^2} \\to 0$ ⇒ a) Đúng.',
      '$n^2 - n = n^2\\left(1 - \\dfrac{1}{n}\\right) \\to +\\infty$ ⇒ b) Sai.',
      '$x^3 \\to -\\infty$ khi $x \\to -\\infty$ ⇒ c) Đúng.',
      'Giới hạn phải bằng $1$, giới hạn trái bằng $-1$ nên không tồn tại giới hạn ⇒ d) Sai.',
    ]),
    sa(1, 'Tính $\\lim\\limits_{x\\to3}\\dfrac{x^2-9}{x-3}$.', ['6'], [
      '$\\dfrac{x^2-9}{x-3} = x + 3$ với $x \\ne 3$.',
      'Giới hạn bằng $3 + 3 = 6$.',
    ]),
    sa(2, 'Tính $\\lim\\left(\\sqrt{n^2 + 4n} - n\\right)$.', ['2'], [
      'Nhân liên hợp: $\\sqrt{n^2+4n} - n = \\dfrac{4n}{\\sqrt{n^2+4n} + n}$.',
      'Chia tử và mẫu cho $n$: $\\dfrac{4}{\\sqrt{1 + \\frac{4}{n}} + 1} \\to \\dfrac{4}{2} = 2$.',
    ]),
    sa(2, 'Tính tổng của cấp số nhân lùi vô hạn có $u_1 = 3$ và công bội $q = \\dfrac{1}{3}$ (viết dưới dạng số thập phân).', ['4.5'], [
      '$S = \\dfrac{u_1}{1 - q} = \\dfrac{3}{1 - \\frac{1}{3}} = \\dfrac{3}{\\frac{2}{3}} = 4{,}5$.',
    ]),
    sa(3, 'Tìm số thực $a$ để hàm số $$f(x) = \\begin{cases} x^2 + ax & \\text{khi } x \\ge 1 \\\\ 3x - 1 & \\text{khi } x < 1 \\end{cases}$$ liên tục tại $x = 1$.', ['1'], [
      '$f(1) = 1 + a$ và $\\lim\\limits_{x\\to1^+} f(x) = 1 + a$.',
      '$\\lim\\limits_{x\\to1^-} f(x) = 3\\cdot1 - 1 = 2$.',
      'Liên tục tại $1$ $\\iff 1 + a = 2 \\iff a = 1$.',
    ]),
  ],
};
