import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LabPanel } from "@/components/Labs";
import { Quiz } from "@/components/Quiz";
import { Video } from "@/components/Video";
import { LESSONS } from "@/lib/lessons";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lesson = LESSONS.find((l) => l.slug === slug);
  return lesson ? { title: `${lesson.title} explained simply`, description: `${lesson.summary} ${lesson.explain[0]}` } : {};
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const i = LESSONS.findIndex((l) => l.slug === slug);
  if (i < 0) notFound();
  const lesson = LESSONS[i];
  const [prev, next] = [LESSONS[i - 1], LESSONS[i + 1]];
  const google = `https://www.google.com/search?q=${encodeURIComponent(`${lesson.title} AI explained simply`)}`;

  return (
    <article>
      <header className="lesson-head">
        <p className="meta">
          <Link className="link" href="/learn">All lessons</Link>
          <span>{lesson.sector}</span>
          <span>Lesson {i + 1} of {LESSONS.length}</span>
        </p>
        <h1>{lesson.title}</h1>
        <p className="lead dim">{lesson.summary}</p>
      </header>

      <div className="lesson">
        <div className="prose">
          {lesson.explain.map((p) => <p key={p}>{p}</p>)}
          <h2>Picture it like this</h2>
          <p>{lesson.analogy}</p>
          <h2>In practice</h2>
          <p>{lesson.example}</p>
          {lesson.lab && <LabPanel lab={lesson.lab} />}
          <h2>Remember</h2>
          <p className="key">{lesson.takeaway}</p>
        </div>

        <aside className="side">
          <Quiz slug={lesson.slug} quiz={lesson.quiz} />
          <section className="panel">
            <h2>Go deeper</h2>
            <Video id={lesson.video[0]} title={lesson.video[1]} />
            <ul className="sources">
              <li>
                <a className="link" href={`https://www.youtube.com/watch?v=${lesson.video[0]}`} target="_blank" rel="noreferrer">{lesson.video[1]}</a>
                <div className="dim">{lesson.video[2]} on YouTube</div>
              </li>
              <li>
                <a className="link" href={lesson.read[0]} target="_blank" rel="noreferrer">{lesson.read[1]}</a>
                <div className="dim">Article</div>
              </li>
              <li><a className="link" href={google} target="_blank" rel="noreferrer">Search Google for more</a></li>
            </ul>
          </section>
        </aside>
      </div>

      <nav className="pager" aria-label="Lessons">
        {prev && <Link className="link" href={`/learn/${prev.slug}`}>Previous: {prev.title}</Link>}
        {next && <Link className="link" href={`/learn/${next.slug}`}>Next: {next.title}</Link>}
      </nav>
    </article>
  );
}
