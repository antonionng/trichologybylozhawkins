import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { ScalpFigure } from "@/components/editorial/ScalpFigure";
import { photography } from "@/lib/visualAssets";
import { formatClinicAddress } from "@/lib/siteContact";
import type { CourseRow } from "@/components/sections/EducationShowcase";
import type { PublishedBlogPost } from "@/server/content/publishedBlog";

type QuizLead = {
  kind: "QUIZ";
  slug: string;
  title: string;
  description?: string | null;
};

function money(amount: number | null | undefined) {
  if (amount == null || !Number.isFinite(Number(amount))) return null;
  const value = Number(amount);
  return Number.isInteger(value) ? `£${value}` : `£${value.toFixed(2)}`;
}

function indexLabel(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function HomeView({
  courses,
  posts,
  quiz,
}: {
  courses: CourseRow[];
  posts: PublishedBlogPost[];
  quiz: QuizLead | null;
}) {
  const essentials =
    courses.find((course) => course.slug === "salon-trichology-essentials") ?? null;
  const essentialsPrice = money(essentials?.price);
  const otherCourses = courses.filter((course) => course.slug !== essentials?.slug);
  const latest = posts.slice(0, 3);

  return (
    <div className="bg-brand-ivory text-brand-graphite">
      <section className="border-b border-brand-graphite/15">
        <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16 lg:py-24">
          <div className="editorial-rise space-y-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-graphite/55">
              01 / The Trichology Academy
            </p>
            <h1 className="max-w-xl font-serif text-[3.1rem] leading-[0.92] text-brand-graphite sm:text-7xl">
              Chair-side trichology for{" "}
              <em className="font-serif italic text-brand-navy">stylists</em>
              <span className="salmon-stop">.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-brand-graphite/75 sm:text-lg">
              A clinical course for UK hairdressers and salon owners, taught by Lorraine Hawkins, trichologist.
              Learn how to read a scalp at the chair, explain what you see, and know when to refer.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/education/salon-trichology-essentials"
                className="inline-flex items-center justify-center bg-brand-graphite px-6 py-3.5 text-sm text-brand-ivory transition-colors hover:bg-brand-navy"
              >
                {essentialsPrice
                  ? `Start Salon Trichology Essentials, ${essentialsPrice}`
                  : "Start Salon Trichology Essentials"}
              </Link>
              <Link
                href="/education"
                className="inline-flex items-center justify-center border border-brand-graphite/25 px-6 py-3.5 text-sm hover:border-brand-graphite"
              >
                See the courses
              </Link>
            </div>
            <p className="max-w-md font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-brand-graphite/50">
              Chair checks, quizzes and a one-page PDF. Not a video lesson.
            </p>
          </div>

          <div className="editorial-rise editorial-rise-delay space-y-6">
            <figure>
              <div className="overflow-hidden border border-brand-graphite/15 bg-brand-navy/5">
                <Image
                  src={photography.hero.src}
                  alt={photography.hero.alt}
                  width={720}
                  height={840}
                  priority
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-brand-graphite/55">
                Lorraine Hawkins, trichologist. {formatClinicAddress(" · ")}
              </figcaption>
            </figure>
            <ScalpFigure />
          </div>
        </Container>
      </section>

      <section className="border-b border-brand-graphite/15" id="offer">
        <Container className="grid gap-10 py-14 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:py-20">
          <div className="space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-graphite/55">02 / The lead course</p>
            <h2 className="font-serif text-4xl leading-none sm:text-5xl">
              Begin with the essentials
              <span className="salmon-stop">.</span>
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-brand-graphite/70">
              Salon Trichology Essentials is the starting point for stylists who want a clear chair-side method, without a long qualification.
            </p>
          </div>
          <div className="border-t border-brand-graphite/20">
            <Link
              href="/education/salon-trichology-essentials"
              className="group grid gap-4 border-b border-brand-graphite/15 py-6 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-baseline"
            >
              <span className="font-mono text-xs tracking-[0.2em] text-brand-graphite/45">01</span>
              <span>
                <span className="block font-serif text-3xl leading-none group-hover:text-brand-navy">
                  {essentials?.title ?? "Salon Trichology Essentials"}
                </span>
                <span className="mt-2 block max-w-xl text-sm leading-relaxed text-brand-graphite/65">
                  {essentials?.subtitle ||
                    "Essential hair and scalp knowledge for stylists and salon teams."}
                </span>
              </span>
              <span className="font-mono text-sm tracking-[0.14em]">
                {essentialsPrice ?? "View course"}
              </span>
            </Link>
            {otherCourses.slice(0, 4).map((course, index) => (
              <Link
                key={course.id}
                href={`/education/${course.slug}`}
                className="group grid gap-4 border-b border-brand-graphite/15 py-5 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-baseline"
              >
                <span className="font-mono text-xs tracking-[0.2em] text-brand-graphite/45">
                  {indexLabel(index + 1)}
                </span>
                <span>
                  <span className="block font-serif text-2xl leading-none group-hover:text-brand-navy">
                    {course.title}
                  </span>
                  {course.subtitle ? (
                    <span className="mt-2 block text-sm text-brand-graphite/60">{course.subtitle}</span>
                  ) : null}
                </span>
                <span className="font-mono text-sm tracking-[0.14em]">{money(course.price) ?? "View"}</span>
              </Link>
            ))}
            <div className="pt-6">
              <Link href="/education/salon-trichology-essentials" className="text-sm underline decoration-brand-graphite/30 underline-offset-4 hover:decoration-brand-graphite">
                Enrol in Salon Trichology Essentials
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {quiz ? (
        <section className="border-b border-brand-graphite/15">
          <Container className="grid gap-6 py-12 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center sm:py-16">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-graphite/55">03 / Free check</p>
            <div>
              <h2 className="font-serif text-3xl leading-none">{quiz.title}</h2>
              {quiz.description ? (
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-graphite/70">{quiz.description}</p>
              ) : null}
            </div>
            <Link
              href={`/quiz/${quiz.slug}`}
              className="inline-flex items-center justify-center border border-brand-graphite px-5 py-3 text-sm hover:bg-brand-graphite hover:text-brand-ivory"
            >
              Start the check
            </Link>
          </Container>
        </section>
      ) : null}

      <section className="border-b border-brand-graphite/15">
        <Container className="py-14 lg:py-20">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-graphite/55">
                {quiz ? "04" : "03"} / Knowledge Hub
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-none">
                From the journal
                <span className="salmon-stop">.</span>
              </h2>
            </div>
            <Link href="/blog" className="hidden text-sm underline decoration-brand-graphite/30 underline-offset-4 sm:inline">
              All articles
            </Link>
          </div>
          <div className="border-t border-brand-graphite/20">
            {latest.map((post, index) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group grid gap-3 border-b border-brand-graphite/15 py-5 sm:grid-cols-[4rem_8rem_minmax(0,1fr)] sm:items-baseline"
              >
                <span className="font-mono text-xs tracking-[0.2em] text-brand-graphite/45">{indexLabel(index)}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand-graphite/45">
                  {post.published}
                </span>
                <span>
                  <span className="block font-serif text-2xl leading-tight group-hover:text-brand-navy">{post.title}</span>
                  {post.excerpt ? (
                    <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-brand-graphite/65 line-clamp-2">
                      {post.excerpt}
                    </span>
                  ) : null}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section>
        <Container className="grid gap-8 py-14 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end lg:py-20">
          <div className="max-w-xl space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-graphite/55">Clinic</p>
            <h2 className="font-serif text-4xl leading-none">
              Consultations in Knutsford
              <span className="salmon-stop">.</span>
            </h2>
            <p className="text-sm leading-relaxed text-brand-graphite/70">
              In-person hair and scalp consultations at {formatClinicAddress()}. Training for salon teams stays online, and in the room when you book a workshop.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <Link href="/education/salon-trichology-essentials" className="inline-flex bg-brand-graphite px-6 py-3.5 text-sm text-brand-ivory hover:bg-brand-navy">
              {essentialsPrice ? `Enrol for ${essentialsPrice}` : "Enrol"}
            </Link>
            <Link href="/clinic" className="text-sm underline decoration-brand-graphite/30 underline-offset-4">
              Clinic details
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
