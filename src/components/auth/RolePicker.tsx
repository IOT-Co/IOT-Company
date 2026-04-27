"use client";

import { authLabelClass, authLabelDenseClass } from "./authFieldStyles";

export type RoleOption = { id: string; label: string; shortLabel?: string };

type RolePickerProps = {
  options: readonly RoleOption[];
  value: string;
  onChange: (id: string) => void;
  groupLabel: string;
  name: string;
  disabled?: boolean;
  /** Tighter grid and copy — one row on `sm+`. */
  compact?: boolean;
};

export function RolePicker({
  options,
  value,
  onChange,
  groupLabel,
  name,
  disabled = false,
  compact = false,
}: RolePickerProps) {
  const chipClass = compact
    ? "justify-center px-2 py-1.5 text-center text-xs"
    : "px-3 py-2.5 text-sm";

  return (
    <fieldset>
      <legend className={compact ? authLabelDenseClass : authLabelClass}>
        {groupLabel}
      </legend>
      <div
        className={
          compact
            ? "mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
            : "mt-3 grid gap-2 sm:grid-cols-2"
        }
      >
        {options.map((opt) => {
          const selected = value === opt.id;
          const text = compact ? (opt.shortLabel ?? opt.label) : opt.label;
          return (
            <label
              key={opt.id}
              className={`flex items-center rounded-xl border transition-[border-color,background-color,box-shadow] duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#5dcaa5]/35 ${chipClass} ${
                disabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer"
              } ${
                selected
                  ? "border-[#0f6e56]/40 bg-[#e1f5ee] text-[#04342c] shadow-[0_0_0_1px_rgba(15,110,86,0.15)]"
                  : "border-[#04342c]/12 bg-white text-[#04342c]/60 hover:border-[#04342c]/20 hover:bg-[#f7faf9]"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={opt.id}
                checked={selected}
                disabled={disabled}
                onChange={() => onChange(opt.id)}
                className="sr-only"
              />
              <span className="w-full font-medium text-inherit">{text}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
