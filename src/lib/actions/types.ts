/** Result returned by form Server Actions (used with useActionState). */
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export const initialFormState: FormState = {};
