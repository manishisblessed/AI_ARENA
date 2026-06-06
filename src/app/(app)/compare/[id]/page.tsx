"use client";

import { useParams } from "next/navigation";
import { ComparisonWorkspace } from "@/components/compare/comparison-workspace";

export default function ComparisonPage() {
  const params = useParams();
  const comparisonId = params.id as string;

  return <ComparisonWorkspace key={comparisonId} comparisonId={comparisonId} />;
}
