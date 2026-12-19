import type { ComponentProps } from "react";
export function Button({
  secondary,
  ...props
}: ComponentProps<"button"> & { secondary?: boolean }) {
  return (
    <button type="button" className={secondary ? "b2" : "b1"} {...props} />
  );
}
