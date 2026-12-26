export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (what = 'Tài nguyên') => new HttpError(404, 'not_found', `${what} không tồn tại`);

/**
 * Dữ liệu công khai, ít đổi (danh mục chương, đề thi): trình duyệt giữ 1 phút, CDN của Vercel giữ 5 phút
 * và trả bản cũ trong lúc làm mới nền. Mỗi lần deploy, Vercel dùng cache mới nên dữ liệu seed mới hiện ngay.
 */
export const PUBLIC_CACHE = 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400';
