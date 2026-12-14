export const mockSave = jest.fn();

export const mockRecover = jest.fn();

export const mockInvalidate = jest.fn();

const MockRedisCache = jest.fn().mockImplementation(() => ({
  save: mockSave,
  recover: mockRecover,
  invalidate: mockInvalidate,
}));

export default MockRedisCache;
