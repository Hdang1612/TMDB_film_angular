import { SectionModel, SubInfoSidebarConfig } from 'src/app/core/model/section';
import { TrendingFilm } from '../../model/trendingMovie';
import { MovieDetail } from 'src/app/core/model/movieDetail';

export const MOVIE_TYPE_MAP: Record<string, { type: string; title: string }> = {
  '': { type: 'popular', title: 'Popular' },
  upcoming: { type: 'upcoming', title: 'UpComing ' },
  'top-rated': { type: 'top_rated', title: 'Top Rated ' },
  'now-playing': { type: 'now_playing', title: 'Now Playing' },
};
export const TV_SHOW_TYPE_MAP: Record<string, { type: string; title: string }> =
  {
    '': { type: 'popular', title: 'Popular TV shows' },
    'airing-today': { type: 'airing_today', title: 'Airing Today' },
    'top-rated': { type: 'top_rated', title: 'Top rated TV shows' },
    'on-tv': { type: 'on_the_air', title: 'On TV' },
  };

export const HOME_SECTIONS: SectionModel[] = [
  {
    key: 'trending',
    title: 'Trending',
    btnGroup: [
      { label: 'Today', value: 'day' },
      { label: 'This Week', value: 'week' },
    ],
    data: [],
    dataType: 'default',

    subNav: '',
    subUrl: '',
  },
  {
    key: 'trailer',
    title: 'Latest Trailers',
    btnGroup: [
      { label: 'Popular', value: 'popular' },
      { label: 'In Theaters', value: 'intheater' },
    ],
    data: [],
    dataType: 'trailer',

    subNav: '',
    subUrl: '',
  },
  {
    key: 'popular',
    title: `What's popular`,
    btnGroup: [
      { label: 'Today', value: 'today' },
      { label: 'This Week', value: 'week' },
    ],
    data: [],
    dataType: 'default',

    subNav: '',
    subUrl: '',
  },
];
export const DETAIL_SECTIONS: SectionModel[] = [
  {
    key: 'cast',
    title: 'Top Cast',
    btnGroup: [],
    data: [],
    dataType: 'cast',

    subNav: 'Full Cast & Crew',
    subUrl: '',
  },
  {
    key: 'season',
    title: 'Current Season',
    btnGroup: [],
    data: [],
    dataType: 'season',
    subNav: 'View all season',
    subUrl: '',
  },
  {
    key: 'social',
    title: `Reviews`,
    btnGroup: [],
    data: [],
    dataType: 'social',

    subNav: 'View all review',
    subUrl: '',
  },
  {
    key: 'media',
    title: `Media`,
    btnGroup: [
      { label: 'Most Popular', value: 'popular' },
      { label: 'Video', value: 'video' },
      { label: 'Backdrop', value: 'backdrop' },
      { label: 'Poster', value: 'poster' },
    ],
    data: [],
    dataType: 'media',

    subNav: '',
    subUrl: '',
  },
  {
    key: 'recommend',
    title: `Recommendations`,
    btnGroup: [],
    data: [],
    dataType: 'recommendation',

    subNav: '',
    subUrl: '',
  },
];

export const PEOPLE_DETAIL_SECTIONS: SectionModel[] = [
  {
    key: 'bio',
    title: 'Biography',
    btnGroup: [],
    data: [],
    dataType: 'text',
    subNav: '',
    subUrl: '',
  },
  {
    key: 'know-for',
    title: 'Know For',
    btnGroup: [],
    data: [],
    dataType: 'default',
    subNav: '',
    subUrl: '',
  },
  {
    key: 'acting',
    title: 'Acting',
    btnGroup: [],
    data: [],
    dataType: 'default',
    subNav: '',
    subUrl: '',
  },
];

export const SOCIAL_ICON_MAP = [
  {
    key: 'facebook_id',
    baseUrl: 'https://www.facebook.com/',
    iconPath: 'assets/icons/social-fb.svg',
  },
  {
    key: 'instagram_id',
    baseUrl: 'https://www.instagram.com/',
    iconPath: 'assets/icons/social-insta.svg',
  },
  {
    key: 'twitter_id',
    baseUrl: 'https://twitter.com/',
    iconPath: 'assets/icons/social-X.svg',
  },
];

export const MEDIA_TYPES = [
  'movie',
  'tv',
  'person',
  'collection',
  'company',
  'keyword',
];
