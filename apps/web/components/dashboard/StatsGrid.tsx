import { StatCard } from "@/components/dashboard/StatCard";
import { getDashboardStats } from "@/lib/data/dashboard";

export async function StatsGrid() {
  const stats = await getDashboardStats();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.key} stat={stat} />
      ))}
    </div>
  );
}
