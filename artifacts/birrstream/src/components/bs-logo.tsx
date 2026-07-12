import bsLogo from "@/assets/decor/bs-logo.svg";

export function BSLogo({ className = "" }: { className?: string }) {
  return (
    <img
      src={bsLogo}
      alt="BirrStream"
      className={`h-8 w-auto object-contain select-none pointer-events-none ${className}`}
    />
  );
}
