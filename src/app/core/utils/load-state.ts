import { catchError, map, Observable, of, OperatorFunction, startWith } from 'rxjs';

export interface LoadState<T> {
  loading: boolean;
  error: boolean;
  data: T | null;
}

/** Biến một request thành 3 trạng thái: đang tải, lỗi, có dữ liệu. */
export function toLoadState<T>(): OperatorFunction<T, LoadState<T>> {
  return (source: Observable<T>) =>
    source.pipe(
      map((data): LoadState<T> => ({ loading: false, error: false, data })),
      startWith<LoadState<T>>({ loading: true, error: false, data: null }),
      catchError(() =>
        of<LoadState<T>>({ loading: false, error: true, data: null })
      )
    );
}
