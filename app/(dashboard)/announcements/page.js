import { AnnouncementsModule } from "@/components/announcements/announcements-module";
import { CoreManagementService } from "@/db/services/core-management-service";

const service = new CoreManagementService();

export default async function AnnouncementsPage({ searchParams }) {
  const params = await searchParams;
  const query = {
    search: params?.search || "",
    priority: params?.priority || "all",
    page: Number(params?.page || 1),
    pageSize: Number(params?.pageSize || 10),
    sortBy: params?.sortBy || "createdAt",
    sortDir: params?.sortDir || "desc",
  };

  const data = await service.getAnnouncementsList(query);
  return <AnnouncementsModule data={data} query={query} />;
}
