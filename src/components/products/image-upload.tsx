"use client";

import { useState, useEffect } from "react";

interface ImageUploadProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function ImageUpload({ value, onChange, error, disabled }: ImageUploadProps) {
  const [preview, setPreview] = useState<string>(value || "");
  const [inputValue, setInputValue] = useState(value || "");

  // Sync local state when parent resets or changes the value
  useEffect(() => {
    setInputValue(value || "");
    setPreview(value?.startsWith("http://") || value?.startsWith("https://") ? value : "");
  }, [value]);

  function handleInput(v: string) {
    setInputValue(v);
    onChange(v);
    if (v.startsWith("http://") || v.startsWith("https://")) {
      setPreview(v);
    } else {
      setPreview("");
    }
  }

  function handleClear() {
    setInputValue("");
    setPreview("");
    onChange("");
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Image URL
      </label>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => handleInput(e.target.value)}
            placeholder="https://example.com/image.jpg"
            disabled={disabled}
            className={`block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
              error
                ? "border-red-400 dark:border-red-500"
                : "border-zinc-300 dark:border-zinc-600"
            }`}
          />
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {/* Preview */}
      {preview ? (
        <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
          <img
            src={preview}
            alt="Preview"
            className="h-full w-full object-cover"
            onError={() => setPreview("")}
          />
        </div>
      ) : inputValue ? (
        <div className="flex aspect-video w-full max-w-xs items-center justify-center rounded-lg border border-dashed border-red-300 bg-red-50 text-xs text-red-500 dark:border-red-700 dark:bg-red-950/20">
          Invalid image URL
        </div>
      ) : (
        <div className="flex aspect-video w-full max-w-xs items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-400 dark:border-zinc-600 dark:bg-zinc-800">
          No image
        </div>
      )}
    </div>
  );
}
