import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Originalni Biss-Tours logo sa starog sajta (PNG 300×86).
 * TODO: potvrditi s Biss — tražiti logo u SVG formatu (oštriji na retina ekranima).
 * `inverted`: na tamnoj pozadini logo stoji na bijeloj pločici (sivi "travel agency" se inače ne vidi).
 */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center", inverted && "rounded-md bg-white px-2.5 py-1.5", className)}>
      <Image src="/images/biss/logo.png" alt="Biss-Tours travel agency" width={300} height={86} priority className="h-9 w-auto lg:h-10" />
    </span>
  );
}
