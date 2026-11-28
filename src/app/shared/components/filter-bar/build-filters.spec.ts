import { buildFilters, DEFAULT_FILTERS } from './build-filters';

describe('buildFilters', () => {
  it('returns null when nothing is selected', () => {
    expect(buildFilters(DEFAULT_FILTERS, 'movie')).toBeNull();
  });

  it('uses the tv date field for dates and sorting', () => {
    const params = buildFilters(
      { ...DEFAULT_FILTERS, sort: 'release_date.desc', from: '2020-01-01' },
      'tv'
    );

    expect(params).toEqual({
      sort_by: 'first_air_date.desc',
      'first_air_date.gte': '2020-01-01',
    });
  });

  it('joins genres and maps the language', () => {
    const params = buildFilters(
      { ...DEFAULT_FILTERS, genres: [28, 12], language: 'vi' },
      'movie'
    );

    expect(params?.['with_genres']).toBe('28,12');
    expect(params?.['with_original_language']).toBe('vi');
  });
});
