import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api/client";

/** Show the backend's field errors under the matching inputs. */
export const applyErrors = <T extends FieldValues>(setError: UseFormSetError<T>) => (error: Error) => {
  if (error instanceof ApiError)
    Object.entries(error.fields).forEach(([name, message]) => setError(name as Path<T>, { message }));
};
