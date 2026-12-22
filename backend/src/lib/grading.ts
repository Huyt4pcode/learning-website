import type { AnswerResponse, QuestionAnswer, QuestionType } from '../db/schema.js';

/**
 * Thang điểm theo cấu trúc đề thi tốt nghiệp THPT từ 2025 (GDPT 2018):
 *  - Trắc nghiệm 4 lựa chọn: 0,25 điểm/câu.
 *  - Đúng/Sai 4 ý: đúng 1 ý 0,1; 2 ý 0,25; 3 ý 0,5; cả 4 ý 1 điểm.
 *  - Trả lời ngắn: 0,5 điểm/câu.
 * Điểm lượt làm = tổng điểm đạt / tổng điểm tối đa × 10.
 */
export const MAX_POINTS: Record<QuestionType, number> = {
  multiple_choice: 0.25,
  true_false: 1,
  short_answer: 0.5,
};
const TF_POINTS = [0, 0.1, 0.25, 0.5, 1];

/** Chuẩn hoá đáp án trả lời ngắn: bỏ khoảng trắng, dấu phẩy thập phân → dấu chấm, phân số a/b → số. */
export function normalizeShort(s: string): { num?: number; text: string } {
  const text = s.trim().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/^\$|\$$/g, '');
  const frac = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(text);
  if (frac) {
    const d = Number(frac[2]);
    if (d !== 0) return { num: Number(frac[1]) / d, text };
  }
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return { num: Number(text), text };
  return { text };
}

export function grade(type: QuestionType, answer: QuestionAnswer, response: AnswerResponse) {
  const max = MAX_POINTS[type];
  switch (type) {
    case 'multiple_choice': {
      const ok = 'index' in answer && 'index' in response && answer.index === response.index;
      return { isCorrect: ok, points: ok ? max : 0, maxPoints: max };
    }
    case 'true_false': {
      if (!('values' in answer) || !('values' in response)) return { isCorrect: false, points: 0, maxPoints: max };
      const n = answer.values.filter((v, i) => response.values[i] === v).length;
      return { isCorrect: n === answer.values.length, points: TF_POINTS[n] ?? 0, maxPoints: max };
    }
    case 'short_answer': {
      if (!('accepted' in answer) || !('text' in response)) return { isCorrect: false, points: 0, maxPoints: max };
      const r = normalizeShort(response.text);
      const ok = answer.accepted.some((a) => {
        const e = normalizeShort(a);
        return e.num !== undefined && r.num !== undefined ? Math.abs(e.num - r.num) < 1e-6 : e.text === r.text;
      });
      return { isCorrect: ok, points: ok ? max : 0, maxPoints: max };
    }
  }
}

/** Kiểm tra response có đúng "hình dạng" với loại câu hỏi không. */
export function isResponseShapeValid(type: QuestionType, response: AnswerResponse, optionCount: number) {
  switch (type) {
    case 'multiple_choice':
      return 'index' in response && Number.isInteger(response.index) && response.index >= 0 && response.index < optionCount;
    case 'true_false':
      return 'values' in response && response.values.length === optionCount;
    case 'short_answer':
      return 'text' in response && response.text.length <= 100;
  }
}
