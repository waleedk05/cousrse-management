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

export default function SetupError({ error, reset }) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader title="Setup Unavailable" subtitle="Unable to load setup wizard" />
      </CardHeader>
      <CardContent>
        <EmptyState
          icon={AlertTriangle}
          title="Unable to start setup"
          description={error?.message || "Please retry to continue onboarding."}
          action={<Button onClick={reset}>Retry</Button>}
        />
      </CardContent>
    </Card>
  );
}
