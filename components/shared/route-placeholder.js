import { Box } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/ui";

export function RoutePlaceholder({ title, description }) {
  return (
    <div className="space-y-8">
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={Box}
        title={`${title} is ready`}
        description="This section is configured and will populate as your team starts using related workflows."
      />
    </div>
  );
}
