import { redirect } from "next/navigation";
import { SetupService } from "@/db/services/setup-service";
import { SetupWizard } from "@/components/setup/setup-wizard";

export const dynamic = "force-dynamic";

const setupService = new SetupService();

export default async function SetupPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const setupState = await setupService.getSetupState();
  const mode = resolvedSearchParams?.mode;
  const canEdit = mode === "edit";

  if (setupState.isCompleted && !canEdit) {
    redirect("/dashboard");
  }

  return <SetupWizard initialState={setupState} canEdit={canEdit} />;
}
