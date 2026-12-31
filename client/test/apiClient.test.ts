import { ApiError, apiRequest } from '../src/api/client';
import { tokenStorage } from '../src/api/tokenStorage';

function mockResponse(status: number, body: unknown): jest.Mock {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: async () => body,
  });
  window.fetch = fetchMock;
  return fetchMock;
}

describe('apiRequest', () => {
  beforeEach(() => tokenStorage.clear());

  it('sends the stored token', async () => {
    tokenStorage.set('abc');
    const fetchMock = mockResponse(200, { ok: true });

    await apiRequest('/notes');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/notes',
      expect.objectContaining({ headers: { Authorization: 'Bearer abc' } }),
    );
  });

  it('turns error responses into ApiError', async () => {
    mockResponse(404, { error: { code: 'NOTE_NOT_FOUND', message: 'Note not found' } });

    await expect(apiRequest('/notes/9')).rejects.toEqual(
      new ApiError(404, 'NOTE_NOT_FOUND', 'Note not found'),
    );
  });
});
