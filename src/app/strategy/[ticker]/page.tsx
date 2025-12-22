import { StrategyClientPage } from "@/components/strategy-client-page";
import { Suspense } from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from 'next/link';

function StrategyPageSkeleton() {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="space-y-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-6 w-32" />
                        </div>
                    ))}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-40" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-72 w-full" />
                </CardContent>
            </Card>
        </div>
    )
}

export default function StrategyPage({ params }: { params: { ticker: string } }) {
  const { ticker } = params;

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
       <header className="mb-8 flex items-center justify-between gap-4">
         <Link href="/" className="flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="h-5 w-5" />
            <h1 className="text-2xl font-bold">Backtest Strategy</h1>
         </Link>
        </header>

      <Suspense fallback={<StrategyPageSkeleton />}>
        <StrategyClientPage ticker={ticker} />
      </Suspense>
    </div>
  );
}
