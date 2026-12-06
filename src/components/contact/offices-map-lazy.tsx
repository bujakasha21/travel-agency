"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const OfficesMapLazy = dynamic(() => import("./offices-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full rounded-2xl sm:h-96" />,
});
