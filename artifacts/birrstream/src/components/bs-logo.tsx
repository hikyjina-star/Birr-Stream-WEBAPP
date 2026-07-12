import bsLogo from "@/assets/decor/bs-logo.svg";

/**
 * Brand logo – fixed 36 × 36 px on every page so it is identical in all headers.
 */
export function BSLogo({ className = "" }: { className?: string }) {
  return (
    <img
      src={bsLogo}
      alt="BirrStream"
      className={`w-9 h-9 object-contain flex-shrink-0 select-none pointer-events-none ${className}`}
    />
  );
}
