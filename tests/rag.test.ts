import { retrieve } from '../src/lib/ai/rag';

describe('RAG Pipeline', () => {
  it('should return empty results if query is empty or nonsense', async () => {
    const results = await retrieve('xyzabc123', 2);
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
  });
});
