import { Suspense } from "react";
import { ResultsDashboard } from "@/components/results/results-dashboard";

interface ResultsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function SharedResults({ searchParams }: ResultsPageProps) {
  const params = await searchParams;
  const sharedPayload = Array.isArray(params.share)
    ? params.share[0]
    : params.share;

  return <ResultsDashboard sharedPayload={sharedPayload} />;
}

function ResultsLoading() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-semibold text-muted-foreground">
        Loading your saved Zamboanga trip...
      </p>
    </div>
  );
}

export default function ResultsPage({ searchParams }: ResultsPageProps) {
  return (
    <Suspense fallback={<ResultsLoading />}>
      <SharedResults searchParams={searchParams} />
    </Suspense>
  );
}
