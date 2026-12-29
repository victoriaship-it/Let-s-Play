import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center rounded-full border-2 px-5 py-2 text-center font-bold transition active:translate-y-0.5";
const variants = {
  primary: "border-primary bg-primary text-white hover:border-[#4f518c] hover:bg-[#4f518c]",
  secondary: "border-line bg-surface text-ink hover:bg-paper",
  /** For dark backgrounds, where the dark purple button would disappear. */
  onDark: "border-plum bg-plum text-white hover:border-line hover:bg-[#5540b0]",
};
const disabledStyle = "disabled:cursor-not-allowed disabled:opacity-50";

type Variant = { variant?: keyof typeof variants };

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & Variant) {
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${disabledStyle} ${className}`}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & Variant) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
