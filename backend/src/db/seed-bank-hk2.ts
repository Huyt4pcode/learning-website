import { mc, sa, tf, type SeedQuestion } from './seed-helpers.js';

export const HK2_BANK: Record<string, SeedQuestion[]> = {
  'ham-so-mu-logarit': [
    mc(1, 'Giá trị của $\\log_2 8$ bằng', ['$3$', '$4$', '$\\dfrac{1}{3}$', '$2$'], 0, [
      '$8 = 2^3$ nên $\\log_2 8 = 3$.',
    ]),
    mc(1, 'Với $a > 0$, biểu thức $a^{\\frac{1}{2}}\\cdot a^{\\frac{3}{2}}$ bằng', ['$a^{\\frac{3}{4}}$', '$a^2$', '$a$', '$a^3$'], 1, [
      '$a^m\\cdot a^n = a^{m+n}$.',
      '$a^{\\frac{1}{2} + \\frac{3}{2}} = a^2$.',
    ]),
    mc(1, 'Tập xác định của hàm số $y = \\log_3(x - 1)$ là', ['$[1;+\\infty)$', '$\\mathbb{R}$', '$(1;+\\infty)$', '$(0;+\\infty)$'], 2, [
      'Hàm số xác định khi $x - 1 > 0 \\iff x > 1$.',
      'Tập xác định $D = (1;+\\infty)$.',
    ]),
    mc(2, 'Nghiệm của phương trình $2^{x-1} = 8$ là', ['$x = 3$', '$x = 4$', '$x = 5$', '$x = 2$'], 1, [
      '$8 = 2^3$ nên $2^{x-1} = 2^3 \\iff x - 1 = 3 \\iff x = 4$.',
    ]),
    mc(2, 'Hàm số nào sau đây nghịch biến trên $\\mathbb{R}$?', ['$y = 2^x$', '$y = e^x$', '$y = \\left(\\dfrac{1}{2}\\right)^x$', '$y = \\left(\\dfrac{3}{2}\\right)^x$'], 2, [
      'Hàm số $y = a^x$ nghịch biến trên $\\mathbb{R}$ khi $0 < a < 1$.',
      'Chỉ có $a = \\dfrac{1}{2}$ thoả mãn.',
    ]),
    mc(2, 'Tập nghiệm của bất phương trình $\\log_2(x + 1) < 3$ là', ['$(-1;7)$', '$(-\\infty;7)$', '$(7;+\\infty)$', '$(-1;8)$'], 0, [
      'Điều kiện: $x + 1 > 0 \\iff x > -1$.',
      'Cơ số $2 > 1$ nên $\\log_2(x+1) < 3 \\iff x + 1 < 8 \\iff x < 7$.',
      'Kết hợp điều kiện: $S = (-1;7)$.',
    ]),
    tf(2, 'Đặt $a = \\log_2 3$. Xét tính đúng sai của các mệnh đề sau:', [
      '$\\log_2 9 = 2a$.',
      '$\\log_2 6 = a + 1$.',
      '$\\log_3 2 = -a$.',
      '$\\log_4 3 = \\dfrac{a}{2}$.',
    ], [true, true, false, true], [
      '$\\log_2 9 = \\log_2 3^2 = 2\\log_2 3 = 2a$ ⇒ a) Đúng.',
      '$\\log_2 6 = \\log_2 2 + \\log_2 3 = 1 + a$ ⇒ b) Đúng.',
      '$\\log_3 2 = \\dfrac{1}{\\log_2 3} = \\dfrac{1}{a}$ ⇒ c) Sai.',
      '$\\log_4 3 = \\log_{2^2} 3 = \\dfrac{1}{2}\\log_2 3 = \\dfrac{a}{2}$ ⇒ d) Đúng.',
    ]),
    tf(2, 'Cho phương trình $4^x - 3\\cdot 2^x + 2 = 0$. Xét tính đúng sai:', [
      'Đặt $t = 2^x$ $(t > 0)$, phương trình trở thành $t^2 - 3t + 2 = 0$.',
      'Phương trình có hai nghiệm phân biệt.',
      'Tổng các nghiệm của phương trình bằng $3$.',
      'Nghiệm lớn nhất của phương trình bằng $2$.',
    ], [true, true, false, false], [
      '$4^x = (2^x)^2 = t^2$ ⇒ a) Đúng.',
      '$t^2 - 3t + 2 = 0 \\iff t = 1$ hoặc $t = 2$ (đều dương), suy ra $x = 0$ hoặc $x = 1$ ⇒ b) Đúng.',
      'Tổng các nghiệm $0 + 1 = 1$ ⇒ c) Sai.',
      'Nghiệm lớn nhất là $1$ ⇒ d) Sai.',
    ]),
    sa(1, 'Tính $\\log_3 81$.', ['4'], [
      '$81 = 3^4$ nên $\\log_3 81 = 4$.',
    ]),
    sa(2, 'Tìm nghiệm của phương trình $\\log_2(3x - 2) = 4$.', ['6'], [
      'Điều kiện: $3x - 2 > 0 \\iff x > \\dfrac{2}{3}$.',
      '$\\log_2(3x-2) = 4 \\iff 3x - 2 = 16 \\iff x = 6$ (thoả mãn).',
    ]),
    sa(2, 'Một người gửi $100$ triệu đồng vào ngân hàng với lãi suất $6\\%$/năm theo hình thức lãi kép. Sau $3$ năm người đó nhận được bao nhiêu triệu đồng (làm tròn đến hàng phần mười)?', ['119.1'], [
      'Công thức lãi kép: $A = P(1 + r)^n$.',
      '$A = 100\\cdot(1{,}06)^3 = 100\\cdot1{,}191016 \\approx 119{,}1$ (triệu đồng).',
    ]),
    sa(3, 'Bất phương trình $\\left(\\dfrac{1}{2}\\right)^{x^2 - 2x} \\ge \\dfrac{1}{8}$ có bao nhiêu nghiệm nguyên?', ['5'], [
      '$\\dfrac{1}{8} = \\left(\\dfrac{1}{2}\\right)^3$, cơ số $\\dfrac{1}{2} < 1$ nên bất phương trình $\\iff x^2 - 2x \\le 3$.',
      '$x^2 - 2x - 3 \\le 0 \\iff -1 \\le x \\le 3$.',
      'Các nghiệm nguyên: $-1; 0; 1; 2; 3$ ⇒ có $5$ nghiệm nguyên.',
    ]),
  ],

  'quan-he-vuong-goc': [
    mc(1, "Cho hình lập phương $ABCD.A'B'C'D'$. Góc giữa hai đường thẳng $AB$ và $A'D'$ bằng", ['$45^\\circ$', '$60^\\circ$', '$90^\\circ$', '$30^\\circ$'], 2, [
      "$A'D' \\parallel AD$ nên góc giữa $AB$ và $A'D'$ bằng góc giữa $AB$ và $AD$.",
      '$ABCD$ là hình vuông nên $\\widehat{BAD} = 90^\\circ$.',
    ]),
    mc(1, 'Đường thẳng $d$ vuông góc với mặt phẳng $(P)$ nếu $d$ vuông góc với', ['một đường thẳng nằm trong $(P)$', 'hai đường thẳng song song nằm trong $(P)$', 'hai đường thẳng cắt nhau nằm trong $(P)$', 'vô số đường thẳng nằm trong $(P)$'], 2, [
      'Điều kiện đường thẳng vuông góc với mặt phẳng: $d$ vuông góc với hai đường thẳng cắt nhau nằm trong $(P)$.',
      'Vô số đường thẳng song song với nhau là chưa đủ.',
    ]),
    mc(1, 'Thể tích khối chóp có diện tích đáy $B$ và chiều cao $h$ là', ['$V = Bh$', '$V = \\dfrac{1}{3}Bh$', '$V = \\dfrac{1}{2}Bh$', '$V = 3Bh$'], 1, [
      'Công thức thể tích khối chóp: $V = \\dfrac{1}{3}Bh$.',
    ]),
    mc(2, 'Cho hình chóp $S.ABCD$ có đáy là hình vuông, $SA \\perp (ABCD)$. Khẳng định nào sau đây đúng?', ['$AB \\perp (SBC)$', '$SC \\perp (ABCD)$', '$BC \\perp (SAB)$', '$CD \\perp (SBC)$'], 2, [
      '$BC \\perp AB$ (vì $ABCD$ là hình vuông) và $BC \\perp SA$ (vì $SA \\perp (ABCD)$).',
      '$AB, SA$ cắt nhau trong $(SAB)$ nên $BC \\perp (SAB)$.',
    ]),
    mc(1, 'Thể tích khối lập phương có cạnh bằng $2a$ là', ['$2a^3$', '$6a^3$', '$4a^3$', '$8a^3$'], 3, [
      '$V = (2a)^3 = 8a^3$.',
    ]),
    mc(2, 'Cho hình chóp $S.ABC$ có $SA \\perp (ABC)$, $SA = a\\sqrt{3}$ và $AB = a$. Góc giữa đường thẳng $SB$ và mặt phẳng $(ABC)$ bằng', ['$60^\\circ$', '$30^\\circ$', '$45^\\circ$', '$90^\\circ$'], 0, [
      '$AB$ là hình chiếu của $SB$ trên $(ABC)$ nên góc cần tìm là $\\widehat{SBA}$.',
      '$\\tan\\widehat{SBA} = \\dfrac{SA}{AB} = \\sqrt{3} \\Rightarrow \\widehat{SBA} = 60^\\circ$.',
    ]),
    tf(2, 'Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a$. Xét tính đúng sai:', [
      '$BD \\perp (SAC)$.',
      'Khoảng cách từ $S$ đến mặt phẳng $(ABCD)$ bằng $a$.',
      'Góc giữa $SC$ và mặt phẳng $(ABCD)$ bằng $45^\\circ$.',
      'Thể tích khối chóp $S.ABCD$ bằng $\\dfrac{a^3}{3}$.',
    ], [true, true, false, true], [
      '$BD \\perp AC$ (hai đường chéo hình vuông) và $BD \\perp SA$ nên $BD \\perp (SAC)$ ⇒ a) Đúng.',
      '$SA \\perp (ABCD)$ nên $d(S,(ABCD)) = SA = a$ ⇒ b) Đúng.',
      'Góc cần tìm là $\\widehat{SCA}$ với $\\tan\\widehat{SCA} = \\dfrac{SA}{AC} = \\dfrac{a}{a\\sqrt{2}} = \\dfrac{1}{\\sqrt{2}}$, nên góc khác $45^\\circ$ ⇒ c) Sai.',
      '$V = \\dfrac{1}{3}\\cdot a^2\\cdot a = \\dfrac{a^3}{3}$ ⇒ d) Đúng.',
    ]),
    tf(2, "Cho hình lập phương $ABCD.A'B'C'D'$ cạnh $a$. Xét tính đúng sai:", [
      "$AA' \\perp (ABCD)$.",
      "Độ dài đường chéo $AC' = a\\sqrt{3}$.",
      "Khoảng cách giữa hai mặt phẳng $(ABCD)$ và $(A'B'C'D')$ bằng $a\\sqrt{2}$.",
      "Góc giữa đường thẳng $A'B$ và mặt phẳng $(ABCD)$ bằng $60^\\circ$.",
    ], [true, true, false, false], [
      'Cạnh bên của hình lập phương vuông góc với mặt đáy ⇒ a) Đúng.',
      "$AC'^2 = AB^2 + AD^2 + AA'^2 = 3a^2$ ⇒ b) Đúng.",
      'Khoảng cách giữa hai mặt đáy bằng cạnh bên, tức bằng $a$ ⇒ c) Sai.',
      "Hình chiếu của $A'B$ trên $(ABCD)$ là $AB$, góc $\\widehat{A'BA}$ có $\\tan = \\dfrac{AA'}{AB} = 1$, nên bằng $45^\\circ$ ⇒ d) Sai.",
    ]),
    sa(1, 'Một khối lăng trụ có diện tích đáy bằng $6$ và chiều cao bằng $5$. Tính thể tích khối lăng trụ đó.', ['30'], [
      '$V = Bh = 6\\cdot5 = 30$.',
    ]),
    sa(2, 'Cho hình chóp $S.ABC$ có $SA \\perp (ABC)$, $SA = 3$, tam giác $ABC$ vuông tại $B$ với $AB = 4$, $BC = 5$. Tính thể tích khối chóp.', ['10'], [
      '$S_{ABC} = \\dfrac{1}{2}\\cdot AB\\cdot BC = \\dfrac{1}{2}\\cdot4\\cdot5 = 10$.',
      '$V = \\dfrac{1}{3}\\cdot S_{ABC}\\cdot SA = \\dfrac{1}{3}\\cdot10\\cdot3 = 10$.',
    ]),
    sa(2, 'Cho hình chóp tứ giác đều $S.ABCD$ có cạnh đáy bằng $2$ và cạnh bên bằng $\\sqrt{6}$. Tính thể tích khối chóp (làm tròn đến hàng phần trăm).', ['2.67', '8/3'], [
      'Gọi $O$ là tâm đáy, $SO \\perp (ABCD)$ và $OA = \\dfrac{AC}{2} = \\dfrac{2\\sqrt{2}}{2} = \\sqrt{2}$.',
      '$SO = \\sqrt{SA^2 - OA^2} = \\sqrt{6 - 2} = 2$.',
      '$V = \\dfrac{1}{3}\\cdot 2^2\\cdot 2 = \\dfrac{8}{3} \\approx 2{,}67$.',
    ]),
    sa(3, "Cho hình lập phương $ABCD.A'B'C'D'$ cạnh bằng $2$. Tính khoảng cách từ $A$ đến mặt phẳng $(A'BD)$ (làm tròn đến hàng phần trăm).", ['1.15'], [
      "Tứ diện $A.A'BD$ có $AA', AB, AD$ đôi một vuông góc và cùng bằng $2$.",
      "Khi đó $\\dfrac{1}{d^2} = \\dfrac{1}{AA'^2} + \\dfrac{1}{AB^2} + \\dfrac{1}{AD^2} = \\dfrac{3}{4}$.",
      '$d = \\dfrac{2}{\\sqrt{3}} \\approx 1{,}15$.',
    ]),
  ],

  'xac-suat': [
    mc(1, 'Gieo một con xúc xắc cân đối, đồng chất. Xác suất để xuất hiện mặt có số chấm chẵn là', ['$\\dfrac{1}{2}$', '$\\dfrac{1}{3}$', '$\\dfrac{1}{6}$', '$\\dfrac{2}{3}$'], 0, [
      'Không gian mẫu có $6$ kết quả; các mặt chẵn: $2, 4, 6$.',
      '$P = \\dfrac{3}{6} = \\dfrac{1}{2}$.',
    ]),
    mc(1, 'Cho hai biến cố $A, B$ xung khắc. Khi đó $P(A \\cup B)$ bằng', ['$P(A)\\cdot P(B)$', '$P(A) + P(B)$', '$P(A) - P(B)$', '$1 - P(A)\\cdot P(B)$'], 1, [
      'Công thức cộng xác suất cho hai biến cố xung khắc: $P(A\\cup B) = P(A) + P(B)$.',
    ]),
    mc(1, 'Cho hai biến cố độc lập $A, B$ với $P(A) = 0{,}4$ và $P(B) = 0{,}5$. Khi đó $P(AB)$ bằng', ['$0{,}9$', '$0{,}1$', '$0{,}2$', '$0{,}45$'], 2, [
      'Hai biến cố độc lập: $P(AB) = P(A)\\cdot P(B) = 0{,}4\\cdot0{,}5 = 0{,}2$.',
    ]),
    mc(2, 'Cho $P(A) = 0{,}5$, $P(B) = 0{,}4$ và $P(AB) = 0{,}2$. Khi đó $P(A\\cup B)$ bằng', ['$0{,}9$', '$0{,}5$', '$1{,}1$', '$0{,}7$'], 3, [
      'Công thức cộng: $P(A\\cup B) = P(A) + P(B) - P(AB)$.',
      '$= 0{,}5 + 0{,}4 - 0{,}2 = 0{,}7$.',
    ]),
    mc(2, 'Một hộp có $5$ viên bi đỏ và $3$ viên bi xanh. Lấy ngẫu nhiên đồng thời $2$ viên bi. Xác suất để lấy được $2$ viên bi đỏ là', ['$\\dfrac{5}{14}$', '$\\dfrac{5}{8}$', '$\\dfrac{3}{14}$', '$\\dfrac{25}{64}$'], 0, [
      '$n(\\Omega) = C_8^2 = 28$.',
      'Số cách lấy $2$ bi đỏ: $C_5^2 = 10$.',
      '$P = \\dfrac{10}{28} = \\dfrac{5}{14}$.',
    ]),
    mc(2, 'Hai xạ thủ bắn độc lập vào một bia, xác suất bắn trúng lần lượt là $0{,}8$ và $0{,}7$. Xác suất để cả hai đều bắn trượt là', ['$0{,}56$', '$0{,}06$', '$0{,}94$', '$0{,}5$'], 1, [
      'Xác suất trượt lần lượt là $0{,}2$ và $0{,}3$.',
      'Hai biến cố độc lập nên $P = 0{,}2\\cdot0{,}3 = 0{,}06$.',
    ]),
    tf(2, 'Gieo hai con xúc xắc cân đối, đồng chất. Gọi $A$: "Tổng số chấm bằng $7$", $B$: "Con xúc xắc thứ nhất xuất hiện mặt $6$ chấm". Xét tính đúng sai:', [
      '$P(A) = \\dfrac{1}{6}$.',
      '$P(B) = \\dfrac{1}{6}$.',
      '$A$ và $B$ là hai biến cố xung khắc.',
      '$A$ và $B$ là hai biến cố độc lập.',
    ], [true, true, false, true], [
      '$n(\\Omega) = 36$; $A = \\{(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)\\}$ nên $P(A) = \\dfrac{6}{36} = \\dfrac{1}{6}$ ⇒ a) Đúng.',
      '$B$ có $6$ kết quả nên $P(B) = \\dfrac{1}{6}$ ⇒ b) Đúng.',
      '$AB = \\{(6,1)\\} \\ne \\varnothing$ nên không xung khắc ⇒ c) Sai.',
      '$P(AB) = \\dfrac{1}{36} = P(A)\\cdot P(B)$ nên $A, B$ độc lập ⇒ d) Đúng.',
    ]),
    tf(2, 'Lớp 11A có $40$ học sinh, trong đó $25$ em thích Toán, $20$ em thích Văn và $10$ em thích cả hai môn. Chọn ngẫu nhiên một học sinh. Xét tính đúng sai:', [
      'Xác suất chọn được học sinh thích Toán là $0{,}625$.',
      'Xác suất chọn được học sinh thích ít nhất một trong hai môn là $0{,}875$.',
      'Xác suất chọn được học sinh không thích môn nào trong hai môn là $0{,}25$.',
      'Hai biến cố "thích Toán" và "thích Văn" độc lập.',
    ], [true, true, false, false], [
      '$P(T) = \\dfrac{25}{40} = 0{,}625$ ⇒ a) Đúng.',
      '$P(T\\cup V) = \\dfrac{25 + 20 - 10}{40} = \\dfrac{35}{40} = 0{,}875$ ⇒ b) Đúng.',
      'Xác suất không thích môn nào là $1 - 0{,}875 = 0{,}125$ ⇒ c) Sai.',
      '$P(T)\\cdot P(V) = 0{,}625\\cdot0{,}5 = 0{,}3125 \\ne P(TV) = 0{,}25$ ⇒ d) Sai.',
    ]),
    sa(1, 'Gieo một đồng xu cân đối $3$ lần. Tính xác suất cả $3$ lần đều xuất hiện mặt ngửa (viết dưới dạng số thập phân).', ['0.125'], [
      'Các lần gieo độc lập, mỗi lần xác suất ngửa là $\\dfrac{1}{2}$.',
      '$P = \\left(\\dfrac{1}{2}\\right)^3 = 0{,}125$.',
    ]),
    sa(2, 'Gieo một đồng xu cân đối $3$ lần. Tính xác suất có ít nhất một lần xuất hiện mặt sấp (viết dưới dạng số thập phân).', ['0.875'], [
      'Biến cố đối: cả $3$ lần đều ngửa, có xác suất $0{,}125$.',
      '$P = 1 - 0{,}125 = 0{,}875$.',
    ]),
    sa(2, 'Một hộp có $4$ viên bi đỏ và $6$ viên bi trắng. Lấy ngẫu nhiên đồng thời $3$ viên bi. Tính xác suất lấy được ít nhất một viên bi đỏ (làm tròn đến hàng phần trăm).', ['0.83', '5/6'], [
      '$n(\\Omega) = C_{10}^3 = 120$.',
      'Biến cố đối "không có bi đỏ" có $C_6^3 = 20$ kết quả.',
      '$P = 1 - \\dfrac{20}{120} = \\dfrac{5}{6} \\approx 0{,}83$.',
    ]),
    sa(3, 'Ba xạ thủ bắn độc lập vào một bia với xác suất bắn trúng lần lượt là $0{,}5$; $0{,}6$; $0{,}7$. Tính xác suất có đúng một người bắn trúng.', ['0.29'], [
      'Xác suất trượt lần lượt là $0{,}5$; $0{,}4$; $0{,}3$.',
      'Chỉ người 1 trúng: $0{,}5\\cdot0{,}4\\cdot0{,}3 = 0{,}06$. Chỉ người 2 trúng: $0{,}5\\cdot0{,}6\\cdot0{,}3 = 0{,}09$. Chỉ người 3 trúng: $0{,}5\\cdot0{,}4\\cdot0{,}7 = 0{,}14$.',
      'Ba trường hợp xung khắc nên $P = 0{,}06 + 0{,}09 + 0{,}14 = 0{,}29$.',
    ]),
  ],

  'dao-ham': [
    mc(1, 'Đạo hàm của hàm số $y = x^3$ là', ["$y' = 3x^2$", "$y' = x^2$", "$y' = 3x$", "$y' = \\dfrac{x^4}{4}$"], 0, [
      "$(x^n)' = nx^{n-1}$ nên $(x^3)' = 3x^2$.",
    ]),
    mc(1, 'Đạo hàm của hàm số $y = \\sin x$ là', ["$y' = -\\cos x$", "$y' = \\cos x$", "$y' = -\\sin x$", "$y' = \\tan x$"], 1, [
      "$(\\sin x)' = \\cos x$.",
    ]),
    mc(1, 'Đạo hàm của hàm số $y = \\ln x$ trên $(0;+\\infty)$ là', ["$y' = \\ln x$", "$y' = e^x$", "$y' = \\dfrac{1}{x}$", "$y' = \\dfrac{1}{x\\ln 10}$"], 2, [
      "$(\\ln x)' = \\dfrac{1}{x}$ với $x > 0$.",
    ]),
    mc(2, 'Đạo hàm của hàm số $y = (2x + 1)^5$ là', ["$y' = 5(2x+1)^4$", "$y' = 10(2x+1)^4$", "$y' = 2(2x+1)^4$", "$y' = 10(2x+1)^5$"], 1, [
      "Đạo hàm hàm hợp: $(u^5)' = 5u^4\\cdot u'$ với $u = 2x + 1$, $u' = 2$.",
      "$y' = 5(2x+1)^4\\cdot2 = 10(2x+1)^4$.",
    ]),
    mc(2, 'Hệ số góc của tiếp tuyến của đồ thị hàm số $y = x^2 - 3x$ tại điểm có hoành độ $x_0 = 2$ là', ['$-2$', '$-1$', '$4$', '$1$'], 3, [
      "$y' = 2x - 3$.",
      "Hệ số góc $k = y'(2) = 4 - 3 = 1$.",
    ]),
    mc(2, 'Một vật chuyển động có phương trình $s(t) = t^3 - 3t^2 + 5t$ ($s$ tính bằng mét, $t$ tính bằng giây). Vận tốc của vật tại thời điểm $t = 2$ là', ['$5\\ \\text{m/s}$', '$6\\ \\text{m/s}$', '$1\\ \\text{m/s}$', '$9\\ \\text{m/s}$'], 0, [
      "$v(t) = s'(t) = 3t^2 - 6t + 5$.",
      '$v(2) = 12 - 12 + 5 = 5$ (m/s).',
    ]),
    tf(2, 'Cho hàm số $f(x) = x^3 - 3x^2 + 2$. Xét tính đúng sai:', [
      "$f'(x) = 3x^2 - 6x$.",
      "$f'(1) = -3$.",
      "$f''(1) = 6$.",
      "Phương trình $f'(x) = 0$ có hai nghiệm $x = 0$ và $x = 2$.",
    ], [true, true, false, true], [
      "$f'(x) = 3x^2 - 6x$ ⇒ a) Đúng.",
      "$f'(1) = 3 - 6 = -3$ ⇒ b) Đúng.",
      "$f''(x) = 6x - 6$ nên $f''(1) = 0$ ⇒ c) Sai.",
      "$3x^2 - 6x = 0 \\iff x = 0$ hoặc $x = 2$ ⇒ d) Đúng.",
    ]),
    tf(2, 'Cho hàm số $y = \\dfrac{2x + 1}{x - 1}$ có đồ thị $(C)$. Xét tính đúng sai:', [
      "$y' = \\dfrac{-3}{(x-1)^2}$.",
      "$y' > 0$ với mọi $x \\ne 1$.",
      'Tiếp tuyến của $(C)$ tại điểm có hoành độ $x = 2$ có phương trình $y = -3x + 11$.',
      'Hệ số góc của tiếp tuyến của $(C)$ tại điểm có hoành độ $x = 0$ bằng $3$.',
    ], [true, false, true, false], [
      "$y' = \\dfrac{2(x-1) - (2x+1)}{(x-1)^2} = \\dfrac{-3}{(x-1)^2}$ ⇒ a) Đúng.",
      "$y' < 0$ với mọi $x \\ne 1$ ⇒ b) Sai.",
      "$y(2) = 5$, $y'(2) = -3$; tiếp tuyến: $y = -3(x - 2) + 5 = -3x + 11$ ⇒ c) Đúng.",
      "$y'(0) = -3 \\ne 3$ ⇒ d) Sai.",
    ]),
    sa(1, "Cho $f(x) = x^2 + 3x$. Tính $f'(1)$.", ['5'], [
      "$f'(x) = 2x + 3$.",
      "$f'(1) = 2 + 3 = 5$.",
    ]),
    sa(2, "Cho $f(x) = \\sqrt{x^2 + 5}$. Tính $f'(2)$ (làm tròn đến hàng phần trăm).", ['0.67', '2/3'], [
      "$f'(x) = \\dfrac{(x^2+5)'}{2\\sqrt{x^2+5}} = \\dfrac{x}{\\sqrt{x^2+5}}$.",
      "$f'(2) = \\dfrac{2}{\\sqrt{9}} = \\dfrac{2}{3} \\approx 0{,}67$.",
    ]),
    sa(2, "Cho $f(x) = \\sin 2x$. Tính $f''\\left(\\dfrac{\\pi}{4}\\right)$.", ['-4'], [
      "$f'(x) = 2\\cos 2x$, $f''(x) = -4\\sin 2x$.",
      "$f''\\left(\\dfrac{\\pi}{4}\\right) = -4\\sin\\dfrac{\\pi}{2} = -4$.",
    ]),
    sa(3, 'Một chất điểm chuyển động có phương trình $s(t) = t^3 - 6t^2 + 9t$ ($s$ tính bằng mét, $t$ tính bằng giây). Tính gia tốc (m/s²) của chất điểm tại thời điểm vận tốc bằng $0$ lần thứ hai.', ['6'], [
      "$v(t) = s'(t) = 3t^2 - 12t + 9 = 0 \\iff t = 1$ hoặc $t = 3$.",
      'Vận tốc bằng $0$ lần thứ hai tại $t = 3$.',
      "$a(t) = v'(t) = 6t - 12$, nên $a(3) = 6$ (m/s²).",
    ]),
  ],
};
