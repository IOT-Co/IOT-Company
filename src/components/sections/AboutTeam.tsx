import { ABOUT_TEAM } from "@/lib/constants";
import { FadeInView } from "@/components/ui/Motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import Image from "next/image";

export function AboutTeam() {
  return (
    <section className="border-t border-border px-4 pb-24 pt-20 sm:px-6 sm:pt-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Leadership"
          title="The co-founders"
          description="The team behind TESTOGAUGE — bridging field instrumentation, engineering rigor, and product."
          align="center"
        />
        {/* One column on phones (CEO reads between the other two). From `md`, three
            columns so the CEO stays the visual center — avoid `sm:grid-cols-2`, which
            puts two cards on row 1 and strands the third below. */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {ABOUT_TEAM.map((member, i) => (
            <FadeInView key={member.name} delay={i * 0.05}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-gradient-to-b from-wash-mid to-transparent shadow-[var(--shadow-card-value)]">
                <div className="relative aspect-[4/5] w-full bg-surface">
                  <Image
                    src={member.imageSrc}
                    alt={`${member.name}, ${member.role}`}
                    fill
                    className="object-cover object-[center_20%]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    priority={member.name === "Ali Mirzaasgari"}
                    unoptimized
                  />
                </div>
                <div className="flex flex-col p-6 sm:p-8">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                    {member.role}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                    {member.bio}
                  </p>
                </div>
              </article>
            </FadeInView>
          ))}
        </div>
      </div>
    </section>
  );
}
