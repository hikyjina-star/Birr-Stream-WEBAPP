import bsLogo from "@/assets/decor/bs-logo.svg";

/**
 * BirrStream brand mark — 80 × 80 px by default (large enough to be readable as a logo).
 * Pass `className` to override size when needed.
 */
export function BSLogo({ className = "" }: { className?: string }) {
  return (
    <img
      src={bsLogo}
      alt="BirrStream"
      className={`w-20 h-20 object-contain flex-shrink-0 select-none pointer-events-none ${className}`}
    />
  );
}
