import { describe, expect, it } from 'vitest';
import { validateShipping } from '@/lib/checkout';

const valid = {
  firstName: 'Erika', lastName: 'Mustermann', email: 'erika@example.com', phone: '+49 681 123456',
  street: 'Musterstraße 1', postalCode: '66111', city: 'Saarbrücken', country: 'Deutschland',
};

describe('validateShipping', () => {
  it('accepts a complete German address', () => {
    expect(validateShipping(valid).errors).toEqual({});
  });

  it('reports one message per invalid field', () => {
    const { data, errors } = validateShipping({ ...valid, email: 'kein-mail', postalCode: '123' });
    expect(data).toBeUndefined();
    expect(Object.keys(errors).sort()).toEqual(['email', 'postalCode']);
  });
});
