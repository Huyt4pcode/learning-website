import type { AnswerResponse, AttemptQuestion, QuestionType } from '../api/types';

export const TYPE_LABEL: Record<QuestionType, string> = {
  multiple_choice: 'Trắc nghiệm',
  true_false: 'Đúng/Sai',
  short_answer: 'Trả lời ngắn',
};
export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const TF_LABELS = ['a', 'b', 'c', 'd', 'e', 'f'];

/** Câu trả lời đã "đủ" để chấm chưa (Đúng/Sai cần chọn đủ 4 ý). */
export function isComplete(q: Pick<AttemptQuestion, 'type' | 'options'>, r: AnswerResponse | null | undefined): r is AnswerResponse {
  if (!r) return false;
  switch (q.type) {
    case 'multiple_choice':
      return 'index' in r;
    case 'true_false':
      return 'values' in r && r.values.length === (q.options?.length ?? 4) && r.values.every((v) => v !== null);
    case 'short_answer':
      return 'text' in r && r.text.trim().length > 0;
  }
}

/** Có trả lời ít nhất một phần chưa (để lưu nháp bài thi). */
export function hasAny(r: AnswerResponse | null | undefined) {
  if (!r) return false;
  if ('index' in r) return true;
  if ('values' in r) return r.values.some((v) => v !== null);
  return r.text.trim().length > 0;
}

export const emptyTf = (n: number) => ({ values: Array.from({ length: n }, () => null as boolean | null) });
