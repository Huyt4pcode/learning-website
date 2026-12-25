import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const questionTypeEnum = pgEnum('question_type', ['multiple_choice', 'true_false', 'short_answer']);
export const attemptModeEnum = pgEnum('attempt_mode', ['practice', 'exam']);

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    displayName: text('display_name').notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('users_email_lower_uq').on(sql`lower(${t.email})`)],
);

export const chapters = pgTable(
  'chapters',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    semester: smallint('semester').notNull(),
    orderIndex: smallint('order_index').notNull(),
    description: text('description').notNull().default(''),
  },
  (t) => [check('chapters_semester_ck', sql`${t.semester} in (1, 2)`)],
);

/**
 * options / answer (jsonb) theo từng dạng:
 *  - multiple_choice: options = string[4],               answer = { index: 0..3 }
 *  - true_false:      options = string[4] (4 mệnh đề a–d), answer = { values: boolean[4] }
 *  - short_answer:    options = null,                    answer = { accepted: string[] }
 * Nội dung dùng LaTeX trong $...$ (inline) và $$...$$ (display).
 */
export const questions = pgTable(
  'questions',
  {
    id: serial('id').primaryKey(),
    chapterId: integer('chapter_id')
      .notNull()
      .references(() => chapters.id, { onDelete: 'cascade' }),
    type: questionTypeEnum('type').notNull(),
    difficulty: smallint('difficulty').notNull().default(1),
    content: text('content').notNull(),
    options: jsonb('options').$type<string[] | null>(),
    answer: jsonb('answer').$type<QuestionAnswer>().notNull(),
    solutionSteps: jsonb('solution_steps').$type<string[]>().notNull().default([]),
    createdAt: createdAt(),
  },
  (t) => [index('questions_chapter_idx').on(t.chapterId)],
);

/**
 * Đề thi có sẵn: cấu trúc cố định (số câu từng phần + thời gian), câu hỏi rút ngẫu nhiên
 * từ ngân hàng của các chương trong phạm vi đề mỗi lần làm.
 */
export const exams = pgTable(
  'exams',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    /** null = cả năm. */
    semester: smallint('semester'),
    chapterSlugs: jsonb('chapter_slugs').$type<string[]>().notNull(),
    mcCount: smallint('mc_count').notNull(),
    tfCount: smallint('tf_count').notNull(),
    saCount: smallint('sa_count').notNull(),
    durationMin: smallint('duration_min').notNull(),
    orderIndex: smallint('order_index').notNull(),
  },
  (t) => [check('exams_counts_ck', sql`${t.mcCount} >= 0 and ${t.tfCount} >= 0 and ${t.saCount} >= 0`)],
);

export const attempts = pgTable(
  'attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mode: attemptModeEnum('mode').notNull(),
    chapterId: integer('chapter_id').references(() => chapters.id, { onDelete: 'set null' }),
    examId: integer('exam_id').references(() => exams.id, { onDelete: 'set null' }),
    /** Thứ tự câu hỏi cố định của lượt làm (để mọi thiết bị thấy cùng một đề). */
    questionIds: jsonb('question_ids').$type<number[]>().notNull(),
    durationSec: integer('duration_sec'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    timeSpentSec: integer('time_spent_sec'),
    correctCount: integer('correct_count'),
    totalCount: integer('total_count').notNull(),
    /** Điểm quy về thang 10. */
    score: real('score'),
  },
  (t) => [index('attempts_user_started_idx').on(t.userId, t.startedAt)],
);

export const attemptAnswers = pgTable(
  'attempt_answers',
  {
    id: serial('id').primaryKey(),
    attemptId: uuid('attempt_id')
      .notNull()
      .references(() => attempts.id, { onDelete: 'cascade' }),
    questionId: integer('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    response: jsonb('response').$type<AnswerResponse>().notNull(),
    isCorrect: boolean('is_correct'),
    points: real('points'),
    maxPoints: real('max_points'),
    answeredAt: timestamp('answered_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('attempt_answers_attempt_question_uq').on(t.attemptId, t.questionId),
    index('attempt_answers_question_idx').on(t.questionId),
  ],
);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** SHA-256 của token – không lưu token gốc. */
    tokenHash: text('token_hash').notNull().unique(),
    /** Một "họ" token cho một phiên đăng nhập; phát hiện tái sử dụng -> thu hồi cả họ. */
    familyId: uuid('family_id').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    userAgent: text('user_agent'),
    createdAt: createdAt(),
  },
  (t) => [index('refresh_tokens_user_idx').on(t.userId), index('refresh_tokens_family_idx').on(t.familyId)],
);

export type QuestionAnswer = { index: number } | { values: boolean[] } | { accepted: string[] };
export type AnswerResponse = { index: number } | { values: (boolean | null)[] } | { text: string };
export type QuestionType = (typeof questionTypeEnum.enumValues)[number];
