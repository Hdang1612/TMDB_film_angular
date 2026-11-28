import { environment } from 'src/environments/environment';
import { SOCIAL_ICON_MAP } from './constants/mock-data';
export function getFullImageUrl(
  path: string | null,
  size: string = 'w500'
): string {
  return path
    ? `${environment.baseUrlImg}${size}${path}`
    : 'assets/images/fallback.png';
}

export function loadSocialLinks(socialData: any) {
  const socialLinks = SOCIAL_ICON_MAP.filter(
    (item) => socialData[item.key]
  ).map((item) => ({
    icon: item.iconPath,
    url: item.baseUrl + socialData[item.key],
  }));

  return socialLinks;
}

export function withImages<
  T extends { poster_path: string | null; backdrop_path: string | null }
>(item: T): T {
  return {
    ...item,
    poster_path: getFullImageUrl(item.poster_path),
    backdrop_path: getFullImageUrl(item.backdrop_path),
  };
}

export function avatarUrl(person: {
  profile_path: string | null;
  gender: number;
}): string {
  if (person.profile_path) return getFullImageUrl(person.profile_path);
  return person.gender === 1
    ? environment.tempFemaleUserUrlImg
    : environment.tempMaleUserUrlImg;
}

// TMDB từ chối page > 500
export function capPages(totalPages: number): number {
  return Math.min(totalPages, 500);
}
