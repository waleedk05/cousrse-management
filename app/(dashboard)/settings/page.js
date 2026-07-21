import { SettingsModule } from "@/components/settings/settings-module";
import { SettingsService } from "@/db/services/settings-service";

const settingsService = new SettingsService();

export default async function SettingsPage() {
  const initialSettings = await settingsService.getAppSettings();

  return <SettingsModule initialSettings={initialSettings} />;
}
