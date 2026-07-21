import { Card, CardContent, PageHeader, Skeleton } from "@/components/ui";

export default function SetupLoading() {
  return (
    <div className="space-y-6">
      <PageHeader title="Setup Wizard" description="Loading setup state..." />

      <Card>
        <CardContent className="space-y-3 p-4">
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-10 w-60" />
          <Skeleton className="h-44 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
