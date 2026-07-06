import { DashboardSkeleton } from "@/components/dashboard/loading-skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading dashboard">
      <DashboardSkeleton />
    </div>
  );
}
