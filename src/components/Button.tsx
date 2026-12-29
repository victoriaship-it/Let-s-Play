import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center rounded-2xl border-2 px-5 py-2 text-center font-bold transition active:translate-y-0.5";
const variants = {
  primary: "border-primary bg-primary text-white hover:bg-[#5a40bb]",
  secondary: "border-line bg-surface text-ink hover:bg-paper",
  accent: "border-accent bg-accent text-ink",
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
