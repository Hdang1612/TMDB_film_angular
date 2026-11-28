import { MediaType } from 'src/app/core/model/media';

export interface FilterValue {
  sort: string;
  genres: number[];
  from: string;
  to: string;
  language: string;
}

export const DEFAULT_FILTERS: FilterValue = {
  sort: 'popularity.desc',
  genres: [],
  from: '',
  to: '',
  language: '',
};

/** Đổi lựa chọn trên giao diện thành tham số của endpoint discover. */
export function buildFilters(
  value: FilterValue,
  type: MediaType
): Record<string, string> | null {
  const { sort, genres, from, to, language } = value;
  const untouched =
    sort === DEFAULT_FILTERS.sort && !genres.length && !from && !to && !language;
  if (untouched) return null;

  const dateField = type === 'tv' ? 'first_air_date' : 'primary_release_date';
  const params: Record<string, string> = {
    sort_by: sort.replace('release_date', dateField),
  };
  if (genres.length) params['with_genres'] = genres.join(',');
  if (from) params[`${dateField}.gte`] = from;
  if (to) params[`${dateField}.lte`] = to;
  if (language) params['with_original_language'] = language;
  // xếp theo điểm mà không chặn số phiếu thì toàn phim chỉ có 1 lượt chấm
  if (sort.startsWith('vote_average')) params['vote_count.gte'] = '200';
  return params;
}
