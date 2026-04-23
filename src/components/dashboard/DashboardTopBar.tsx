import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { auth } from "@/auth";

export async function DashboardTopBar() {
  const session = await auth();
  const email = session?.user?.email;
  const name = session?.user?.name;

  return (
    <header className="sticky top-0 z-30 hidden border-b border-border/80 bg-background/70 px-6 py-3 backdrop-blur-xl backdrop-saturate-150 md:block">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">Dashboard</p>
          <p className="text-xs text-muted">Programs & account</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <ThemeToggle />
          <div className="text-right text-sm leading-tight">
            {name?.trim() ? (
              <>
                <p className="font-medium text-foreground">{name.trim()}</p>
                {email ? (
                  <p className="text-xs text-muted-foreground">{email}</p>
                ) : null}
              </>
            ) : (
              <p className="font-medium text-foreground">{email || "Account"}</p>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
