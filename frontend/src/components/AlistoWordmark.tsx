import React from "react";
import { cn } from "@/lib/utils";

interface AlistoWordmarkProps {
  className?: string;
}

export const AlistoWordmark: React.FC<AlistoWordmarkProps> = ({ className }) => {
  return (
    <span
      aria-label="AListō"
      className={cn("inline-flex items-baseline font-extrabold text-[#007AFF]", className)}
    >
      <span aria-hidden="true">AL</span>
      <span aria-hidden="true" className="relative inline-block leading-none">
        &#305;
        <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[0.04em] w-[0.19em] h-[0.19em] rounded-full bg-[#28C858]" />
      </span>
      <span aria-hidden="true">st</span>
      <span aria-hidden="true" className="relative inline-block leading-none">
        o
        <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[0.09em] w-[0.48em] h-[0.11em] rounded-full bg-[#28C858]" />
      </span>
    </span>
  );
};

export default AlistoWordmark;
