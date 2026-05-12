import { auth } from "@/auth";
import { DashboardPageIntro } from "@/components/marketing/DashboardPageIntro";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { OverviewClient } from "./OverviewClient";
import { OverviewProgramProvider } from "./OverviewProgramContext";

export default async function DashboardOverviewPage() {
  const session = await auth();
  const name = session?.user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <DashboardPageIntro
        imageSrc={IOT_IMAGES.siteEngineeringThumb}
        imageAlt="Commercial environmental monitoring dashboard"
        title={`Good day, ${name}`}
        description="Here's your monitoring overview."
      />

      {/* Live monitoring */}
      <OverviewProgramProvider>
        <OverviewClient />
      </OverviewProgramProvider>
    </div>
  );
}
