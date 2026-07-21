import { Card, CardContent, Skeleton } from "@/components/ui";

export default function RootLoading() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <Skeleton className="h-8 w-56" />
      <Card>
        <CardContent className="space-y-3 p-4">
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-28 w-full" />
        </CardContent>
      </Card>
    </main>
  );
}
