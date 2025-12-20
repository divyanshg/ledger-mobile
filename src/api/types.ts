import { type AxiosError } from 'axios';

export type PaginateQuery<T> = {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
};

export interface APIResponse<T> {
  code: number;
  message: string;
  data?: T;
}

export interface PaginatedAPIResponse<T> extends APIResponse<T> {
  pagination: {
    totalPages: number;
    totalCount: number;
    currentPage: number;
    limit: number;
  };
}

export type APIError = AxiosError<Omit<APIResponse<undefined>, 'data'>>;
