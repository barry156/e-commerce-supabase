import { z } from 'zod';

export const shippingSchema = z.object({
  firstName: z.string().trim().min(1, 'Bitte Vornamen angeben').max(80),
  lastName: z.string().trim().min(1, 'Bitte Nachnamen angeben').max(80),
  email: z.string().trim().email('Bitte gültige E-Mail-Adresse angeben'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s/()-]{5,}$/, 'Bitte gültige Telefonnummer angeben'),
  street: z.string().trim().min(3, 'Bitte Straße und Hausnummer angeben').max(120),
  postalCode: z.string().trim().regex(/^\d{5}$/, 'Postleitzahl muss 5 Ziffern haben'),
  city: z.string().trim().min(2, 'Bitte Stadt angeben').max(80),
  country: z.string().trim().min(2).max(60),
});

export type ShippingForm = z.infer<typeof shippingSchema>;
export type ShippingErrors = Partial<Record<keyof ShippingForm, string>>;

export function validateShipping(data: unknown): { data?: ShippingForm; errors: ShippingErrors } {
  const result = shippingSchema.safeParse(data);
  if (result.success) return { data: result.data, errors: {} };
  const errors: ShippingErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ShippingForm;
    errors[key] ??= issue.message;
  }
  return { errors };
}
