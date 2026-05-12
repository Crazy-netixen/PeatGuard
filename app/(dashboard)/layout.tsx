import { PeatGuardShell } from "@/components/shell/PeatGuardShell";

export const dynamic = "force-dynamic";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <PeatGuardShell>{children}</PeatGuardShell>;
}
