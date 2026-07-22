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

export default function DashboardRouteError({ error, reset }) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Module Unavailable"
          subtitle="Something went wrong while loading this dashboard page"
        />
      </CardHeader>
      <CardContent>
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load page"
          description={error?.message || "Please retry in a few moments."}
          action={<Button onClick={reset}>Retry</Button>}
        />
      </CardContent>
    </Card>
  );
}
