import { SectionModel } from '../model/section';

// Hằng *_SECTIONS là cấu hình dùng chung, mỗi component phải làm việc trên bản copy
export function cloneSections(sections: SectionModel[]): SectionModel[] {
  return sections.map((section) => ({ ...section, data: [] }));
}
