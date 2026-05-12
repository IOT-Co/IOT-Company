import { HOME_SOLUTIONS } from "@/lib/constants";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SolutionSection } from "@/components/sections/SolutionSection";

export function SolutionsPreview() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Solutions"
          title="Where monitoring changes outcomes"
          description="From walk-in fridges to server rooms, EnviroWatch systems support temperature monitoring, humidity control, and environmental compliance across commercial spaces."
        />
        <div className="mt-20 flex flex-col gap-24 lg:gap-28">
          {HOME_SOLUTIONS.map((solution, index) => (
            <SolutionSection
              key={solution.id}
              title={solution.title}
              description={solution.description}
              bullets={solution.bullets}
              reverse={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
