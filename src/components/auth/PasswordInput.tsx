"use client";

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState, type InputHTMLAttributes } from "react";
import {
  authControlClass,
  authLabelClass,
  authLabelDenseClass,
} from "./authFieldStyles";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  /** Stable id for label + input */
  inputId: string;
  /** Tighter label + field (compact sign-up). */
  dense?: boolean;
};

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    {
      label,
      inputId,
      className = "",
      dense = false,
      disabled,
      "aria-describedby": ariaDescribedBy,
      ...rest
    },
    ref,
  ) {
    const [show, setShow] = useState(false);
    const describedBy = [ariaDescribedBy].filter(Boolean).join(" ") || undefined;
    const labelCls = dense ? authLabelDenseClass : authLabelClass;
    const pad = dense ? "px-3 py-2.5" : "px-4 py-3";
    const gap = dense ? "mt-1.5" : "mt-2";

    return (
      <div>
        <label htmlFor={inputId} className={labelCls}>
          {label}
        </label>
        <div className={`relative ${gap}`}>
          <input
            ref={ref}
            id={inputId}
            type={show ? "text" : "password"}
            disabled={disabled}
            aria-describedby={describedBy}
            className={`${authControlClass} ${pad} pr-11 disabled:opacity-50 ${className}`}
            {...rest}
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none"
            onClick={() => setShow((s) => !s)}
            aria-pressed={show}
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? (
              <EyeOff className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
            ) : (
              <Eye className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
            )}
          </button>
        </div>
      </div>
    );
  },
);
