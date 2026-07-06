"use client";

import { useFormContext } from "react-hook-form";
import type { FieldValues, Path } from "react-hook-form";

interface InputFieldProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  disabled?: boolean;
}

export function InputField<T extends FieldValues>({
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  disabled,
}: InputFieldProps<T>) {
  const {
    register,
    formState: { errors },
  } = useFormContext<T>();

  const error = errors[name];
  const errorMessage = error?.message as string | undefined;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={name}
        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
      >
        {label}
      </label>
      <input
        id={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        {...register(name)}
        className={`
          block w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-sm
          transition-colors duration-150
          placeholder:text-zinc-400 dark:placeholder:text-zinc-500
          focus:outline-none focus:ring-2 focus:ring-offset-0
          disabled:cursor-not-allowed disabled:opacity-60
          ${
            errorMessage
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/30 dark:border-red-500 dark:focus:ring-red-400/30"
              : "border-zinc-300 focus:border-blue-500 focus:ring-blue-500/30 dark:border-zinc-600 dark:focus:ring-blue-400/30"
          }
          bg-white dark:bg-zinc-800
          text-zinc-900 dark:text-zinc-100
        `}
      />
      {errorMessage && (
        <p className="text-sm text-red-500 dark:text-red-400" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
