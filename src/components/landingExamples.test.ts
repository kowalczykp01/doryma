import { describe, expect, it } from 'vitest';
import { analyze } from '../rhyme/analyze';
import { DEMO, MULTIPLICITY } from './landingExamples';

const colored = (verse: number) =>
  analyze(DEMO).verses[verse]!.segments.filter((s) => s.color !== undefined).map((s) => s.text);

describe('landing demo (ui.md, Strona startowa)', () => {
  it('shows a triple rhyme across words of different parts of speech', () => {
    const group = analyze(DEMO).groups.find((g) => g.occurrences.some((o) => o.text === 'śpi całe miasto'));
    expect(group?.multiplicity).toBe(3);
    expect(group?.occurrences.map((o) => o.text)).toContain('nim zgaśnie światło');
  });

  it('shows the inexact i = y rhyme, a double rhyme and a rhyme with a gap', () => {
    expect(colored(0)).toContain('piszę');
    expect(colored(1)).toEqual(['stygnie', 'ranem', 'jasno']);
    expect(colored(3)).toEqual(['wcale', 'łatwo']);
  });

  it('R-07: each multiplicity example is one rhyme of that multiplicity', () => {
    MULTIPLICITY.forEach((row, k) => {
      const groups = analyze(row.pair).groups;
      expect(groups).toHaveLength(1);
      expect(groups[0]!.multiplicity).toBe(k + 1);
    });
  });
});
