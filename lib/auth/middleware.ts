import { z } from 'zod';
import { User } from '@/lib/db/schema';
import { getUser } from '@/lib/db/queries';
import { redirect } from 'next/navigation';

export type ActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>; // Field-specific errors
  [key: string]: any; // This allows for additional properties
};

type ValidatedActionFunction<S extends z.ZodType<any, any>, T> = (
  data: z.infer<S>,
  formData: FormData
) => Promise<T>;

export function validatedAction<S extends z.ZodType<any, any>, T>(
  schema: S,
  action: ValidatedActionFunction<S, T>
) {
  return async (prevState: ActionState, formData: FormData) => {
    const formDataObj = Object.fromEntries(formData);
    const result = schema.safeParse(formDataObj);
    if (!result.success) {
      // Collect field-specific errors
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path.length > 0) {
          // path is like ['email'] or ['password']
          const fieldName = err.path[0] as string;
          fieldErrors[fieldName] = err.message;
        }
      });

      // Also return the first error for backward compatibility
      return {
        error: result.error.errors[0].message,
        fieldErrors,
        ...formDataObj
      };
    }

    return action(result.data, formData);
  };
}

type ValidatedActionWithUserFunction<S extends z.ZodType<any, any>, T> = (
  data: z.infer<S>,
  formData: FormData,
  user: User
) => Promise<T>;

export function validatedActionWithUser<S extends z.ZodType<any, any>, T>(
  schema: S,
  action: ValidatedActionWithUserFunction<S, T>
) {
  return async (prevState: ActionState, formData: FormData) => {
    const user = await getUser();
    if (!user) {
      throw new Error('User is not authenticated');
    }

    const formDataObj = Object.fromEntries(formData);
    const result = schema.safeParse(formDataObj);
    if (!result.success) {
      // Collect field-specific errors
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path.length > 0) {
          // path is like ['email'] or ['password']
          const fieldName = err.path[0] as string;
          fieldErrors[fieldName] = err.message;
        }
      });

      // Also return the first error for backward compatibility
      return {
        error: result.error.errors[0].message,
        fieldErrors,
        ...formDataObj
      };
    }

    return action(result.data, formData, user);
  };
}
