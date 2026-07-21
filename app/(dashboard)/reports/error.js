"use client";

import { AlertTriangle } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  SectionHeader,
} from "@/components/ui";

export default function ReportsError({ error, reset }) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Reports Unavailable"
          subtitle="An unexpected error occurred while loading reports"
        />
      </CardHeader>
      <CardContent>
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load reports"
          description={error?.message || "Please try again."}
          action={<Button onClick={reset}>Retry</Button>}
        />
      </CardContent>
    </Card>
  );
}
