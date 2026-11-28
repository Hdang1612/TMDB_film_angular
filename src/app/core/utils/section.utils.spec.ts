import { DETAIL_SECTIONS } from './constants/mock-data';
import { cloneSections } from './section.utils';

describe('cloneSections', () => {
  it('does not leak data into the shared config', () => {
    const copy = cloneSections(DETAIL_SECTIONS);
    copy[0].data = [1];

    expect(DETAIL_SECTIONS[0].data).toEqual([]);
    expect(cloneSections(DETAIL_SECTIONS)[0].data).toEqual([]);
  });
});
