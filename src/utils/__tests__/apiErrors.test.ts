import { describe, it, expect } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { ApiError, normalizeApiError } from '@/utils/apiErrors';

const makeAxiosError = (
  message: string,
  status?: number,
  data?: unknown,
): AxiosError => {
  const response =
    status !== undefined
      ? ({ status, data } as AxiosResponse)
      : undefined;

  return new AxiosError(message, 'ERR_BAD_REQUEST', undefined, undefined, response);
};

describe('normalizeApiError', () => {
  it('normalizes non-Axios Error instances and unknown values', () => {
    const err = normalizeApiError(new Error('Boom'));
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe('Boom');

    const unknownErr = normalizeApiError('unexpected');
    expect(unknownErr.message).toBe('Unknown error');
  });

  it('normalizes network errors without response data', () => {
    const err = normalizeApiError(makeAxiosError('Network Error'));
    expect(err.message).toBe('Network Error');
    expect(err.status).toBeUndefined();
  });

  it('normalizes string, DRF detail, and non_field_errors payloads', () => {
    const strErr = normalizeApiError(makeAxiosError('Bad', 400, 'Plain error'));
    expect(strErr.message).toBe('Plain error');
    expect(strErr.status).toBe(400);

    const detailErr = normalizeApiError(
      makeAxiosError('Not Found', 404, { detail: 'Artwork not found' }),
    );
    expect(detailErr.message).toBe('Artwork not found');
    expect(detailErr.status).toBe(404);

    const nonFieldErr = normalizeApiError(
      makeAxiosError('Bad', 400, {
        non_field_errors: ['Invalid credentials'],
      }),
    );
    expect(nonFieldErr.message).toBe('Invalid credentials');
  });

  it('extracts field validation errors into fieldErrors and message', () => {
    const fieldErr = normalizeApiError(
      makeAxiosError('Validation', 400, {
        category: ['pop_art is not one of the available choices.'],
        price: ['Ensure this value is greater than 0.'],
      }),
    );

    expect(fieldErr.status).toBe(400);
    expect(fieldErr.fieldErrors).toEqual({
      category: ['pop_art is not one of the available choices.'],
      price: ['Ensure this value is greater than 0.'],
    });
    expect(fieldErr.message).toContain('category: pop_art');
    expect(fieldErr.message).toContain('price: Ensure this value');
  });
});
