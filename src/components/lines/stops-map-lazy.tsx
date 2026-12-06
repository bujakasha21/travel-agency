"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const StopsMapLazy = dynamic(() => import("./stops-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-80 w-full rounded-2xl sm:h-[28rem]" />,
});
