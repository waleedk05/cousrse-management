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

export default function RootError({ error, reset }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <SectionHeader
            title="Unexpected Error"
            subtitle="An unexpected application error occurred"
          />
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={AlertTriangle}
            title="Something went wrong"
            description={
              error?.message || "Please retry. If this continues, contact support."
            }
            action={<Button onClick={reset}>Retry</Button>}
          />
        </CardContent>
      </Card>
    </main>
  );
}
