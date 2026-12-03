import { describe, expect, it } from 'vitest';
import { chessResults } from './portfolio';

describe('Tournament facts', () => {
  it('records exactly one third-place LWS Championship result', () => {
    const results = chessResults.filter(result => result.title === 'LWS Championship');
    expect(results).toEqual([{ title: 'LWS Championship', result: '3rd Place', count: '×1' }]);
  });
});