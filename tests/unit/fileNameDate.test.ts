import { describe, expect, it } from 'vitest';
import { dateFromFileName } from '../../src/indexing/fileNameDate';

const NOW = Date.UTC(2026, 11, 12);
const at = (...p: number[]) => Date.UTC(p[0]!, p[1]! - 1, p[2]!, p[3] ?? 0, p[4] ?? 0, p[5] ?? 0);

// UT-02b (A-01 of the 12/12/2026 functional campaign): date read from the file name
describe('dateFromFileName', () => {
  it.each([
    ['IMG-20220609-WA0000.jpg', at(2022, 6, 9)],
    ['20250301_092439.jpg', at(2025, 3, 1, 9, 24, 39)],
    ['2015-02-26 20.14.19.jpeg', at(2015, 2, 26, 20, 14, 19)],
    ['PXL_20230412_183015123.jpg', at(2023, 4, 12, 18, 30, 15)],
    ['Screenshot_2021-03-04-10-11-12.png', at(2021, 3, 4, 10, 11, 12)],
    ['IMG00219-20140724-1819.jpg', at(2014, 7, 24, 18, 19)],
    ['IMG_20191231_235959.jpg', at(2019, 12, 31, 23, 59, 59)],
  ])('reads %s', (name, expected) => {
    expect(dateFromFileName(name, NOW)).toBe(expected);
  });

  it.each([
    'received_1014638756973377.jpeg',
    'DSC_1728.JPG',
    'IMG_0066.JPG',
    'photo-20211340.jpg',
    '2021-02-30 vacances.jpg',
    '19850704.jpg',
    'scan-20991231.jpg',
    'Sans titre.bmp',
  ])('finds no date in %s', (name) => {
    expect(dateFromFileName(name, NOW)).toBeNull();
  });
});
