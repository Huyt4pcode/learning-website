import type { QuestionAnswer, QuestionType } from './schema.js';

export type SeedQuestion = {
  type: QuestionType;
  difficulty: 1 | 2 | 3;
  content: string;
  options: string[] | null;
  answer: QuestionAnswer;
  solutionSteps: string[];
};

/** Trắc nghiệm 4 phương án; `index` là phương án đúng (0..3). */
export const mc = (difficulty: 1 | 2 | 3, content: string, options: string[], index: number, solutionSteps: string[]): SeedQuestion => ({
  type: 'multiple_choice', difficulty, content, options, answer: { index }, solutionSteps,
});
/** Đúng/Sai 4 ý a–d. */
export const tf = (difficulty: 1 | 2 | 3, content: string, statements: string[], values: boolean[], solutionSteps: string[]): SeedQuestion => ({
  type: 'true_false', difficulty, content, options: statements, answer: { values }, solutionSteps,
});
/** Trả lời ngắn; `accepted` là các cách viết được chấp nhận (so sánh theo giá trị số). */
export const sa = (difficulty: 1 | 2 | 3, content: string, accepted: string[], solutionSteps: string[]): SeedQuestion => ({
  type: 'short_answer', difficulty, content, options: null, answer: { accepted }, solutionSteps,
});

/** Bảng tần số mẫu số liệu ghép nhóm dạng KaTeX (hiển thị cuộn ngang trên màn hình hẹp). */
export const freqTable = (label: string, groups: string[], countLabel: string, counts: number[]) =>
  `$$\\begin{array}{|c|${'c|'.repeat(groups.length)}}\\hline \\text{${label}} & ${groups.join(' & ')} \\\\ \\hline \\text{${countLabel}} & ${counts.join(' & ')} \\\\ \\hline\\end{array}$$`;
