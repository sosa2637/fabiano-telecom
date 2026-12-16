"use client";

import dynamic from "next/dynamic";
import { Suspense, useMemo } from "react";
import { createPostgresAdapter } from "@prisma/studio-core/data/postgres-core";
import { createStudioBFFClient } from "@prisma/studio-core/data/bff";
import "@prisma/studio-core/ui/index.css";

const Studio = dynamic(
  () => import("@prisma/studio-core/ui").then((module) => module.Studio),
  { ssr: false }
);

function StudioLoading() {
  return (
    <div className="flex h-full min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
        <p className="mt-4 text-sm font-semibold text-slate-600">Chargement de Prisma Studio…</p>
      </div>
    </div>
  );
}

export default function PrismaStudioClient() {
  const adapter = useMemo(() => {
    const executor = createStudioBFFClient({ url: "/api/studio" });
    return createPostgresAdapter({ executor });
  }, []);

  return (
    <div className="min-h-[calc(100vh-170px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Suspense fallback={<StudioLoading />}>
        <div className="h-[calc(100vh-190px)] min-h-[520px]">
          <Studio adapter={adapter} />
        </div>
      </Suspense>
    </div>
  );
}
