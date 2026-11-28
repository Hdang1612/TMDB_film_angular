import { Pipe, PipeTransform } from '@angular/core';
import { getFullImageUrl } from 'src/app/core/utils/img.utils';

@Pipe({
  name: 'fullImageUrl',
})
export class FullImageUrlPipe implements PipeTransform {
  transform(path: string | null | undefined, size: string = 'w500'): string {
    return getFullImageUrl(path ?? null, size);
  }
}
