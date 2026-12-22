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
