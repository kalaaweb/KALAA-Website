import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

import birthImg from "@/assets/chapter-birth.jpg";
import handsImg from "@/assets/chapter-hands.jpg";
import processImg from "@/assets/chapter-process.jpg";
import outcomeImg from "@/assets/chapter-outcome.jpg";

type Align = "left" | "center" | "right";

interface Chapter {
  index: string;
  kicker: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  align: Align;
  accent: string; // css color token name
}

const chapters: Chapter[] = [
  {
    index: "I",
    kicker: "Birth of the Atelier",
    title: "A handful of hands chose to make meaning, not garments.",
    body: "We found artisans who remembered the slow rhythms of craft — those who stitch story into cloth, not just seams. Together we started an atelier where heritage techniques meet contemporary forms.",
    image: birthImg,
    alt: "Artisan hands weaving raw indigo and ochre textile in a dim atelier",
    align: "left",
    accent: "var(--ochre)",
  },
  {
    index: "II",
    kicker: "The Hands",
    title: "Hands that dye, weave and embroider — each with a memory and a patience.",
    body: "They transform time into texture and technique into a language we wear.",
    image: handsImg,
    alt: "Indigo-stained hands lifting dyed cloth from a dye vat",
    align: "right",
    accent: "var(--indigo)",
  },
  {
    index: "III",
    kicker: "The Process",
    title: "Our atelier moves slowly: sketches, samples, conversations with makers.",
    body: "Each iteration learns from the last. The result holds both place and purpose.",
    image: processImg,
    alt: "Handloom with fabric sketches, pencils and colour swatches on a workbench",
    align: "left",
    accent: "var(--clay)",
  },
  {
    index: "IV",
    kicker: "The Outcome",
    title: "Pieces that read like stories — each stitch an anecdote, each pattern an echo.",
    body: "We invite you to listen with your eyes and carry a story forward.",
    image: outcomeImg,
    alt: "Macro detail of gold and madder-red hand embroidery on natural linen",
    align: "right",
    accent: "var(--madder)",
  },
];

function ChapterLayer({
  chapter,
  index,
  total,
  progress,
}: {
  chapter: Chapter;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const seg = 1 / total;
  const center = (index + 0.5) * seg;
  const half = seg / 2;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));

  const isFirst = index === 0;
  const isLast = index === total - 1;

  // Crossfade window for the whole layer (image + scrim).
  // All offsets MUST stay within [0,1] so Motion can build native scroll animations.
  const layerOpacity = useTransform(
    progress,
    [
      clamp(center - half),
      clamp(center - half * 0.55),
      clamp(center + half * 0.55),
      clamp(center + half),
    ],
    [isFirst ? 1 : 0, 1, 1, isLast ? 1 : 0],
  );

  // Image drifts and slowly settles for a living, parallax feel
  const imageScale = useTransform(
    progress,
    [clamp(center - half), clamp(center + half)],
    [1.18, 1.04],
  );
  const imageY = useTransform(
    progress,
    [clamp(center - half), clamp(center + half)],
    ["-4%", "4%"],
  );

  // Text reveals slightly inside the layer window
  const textOpacity = useTransform(
    progress,
    [
      clamp(center - half * 0.5),
      clamp(center - half * 0.18),
      clamp(center + half * 0.2),
      clamp(center + half * 0.62),
    ],
    [isFirst ? 1 : 0, 1, 1, isLast ? 1 : 0],
  );
  const textY = useTransform(
    progress,
    [clamp(center - half), center, clamp(center + half)],
    ["42px", "0px", "-42px"],
  );

  const alignClasses: Record<Align, string> = {
    left: "items-end md:items-center justify-start text-left",
    center: "items-end md:items-center justify-center text-center",
    right: "items-end md:items-center md:justify-end text-left md:text-right",
  };

  return (
    <motion.div
      style={{ opacity: layerOpacity }}
      className="absolute inset-0"
      aria-hidden="true"
    >
      {/* Image */}
      <motion.div style={{ scale: imageScale, y: imageY }} className="absolute inset-0">
        <img
          src={chapter.image}
          alt={chapter.alt}
          loading={index === 0 ? "eager" : "lazy"}
          width={1920}
          height={1080}
          className="h-full w-full object-cover"
        />
      </motion.div>

      {/* Scrims for legibility */}
      <div className="absolute inset-0 bg-stage/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-stage via-stage/35 to-stage/10" />
      <div
        className={
          chapter.align === "right"
            ? "absolute inset-0 bg-gradient-to-l from-stage/85 via-stage/30 to-transparent"
            : "absolute inset-0 bg-gradient-to-r from-stage/85 via-stage/30 to-transparent"
        }
      />

      {/* Text */}
      <div
        className={`relative z-10 flex h-full w-full px-7 pb-24 md:px-[8vw] md:pb-0 ${alignClasses[chapter.align]}`}
      >
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="max-w-[34rem] text-stage-foreground"
        >
          <div className="mb-5 flex items-center gap-4">
            <span
              className="font-display text-2xl italic"
              style={{ color: chapter.accent }}
            >
              {chapter.index}
            </span>
            <span
              className="h-px w-12"
              style={{ backgroundColor: chapter.accent }}
            />
            <span className="font-body text-xs uppercase tracking-[0.32em] text-stage-foreground/70">
              {chapter.kicker}
            </span>
          </div>
          <h2 className="font-display text-3xl font-light leading-[1.1] text-balance md:text-[2.9rem] md:leading-[1.08]">
            {chapter.title}
          </h2>
          <p className="mt-6 max-w-md font-body text-base font-light leading-relaxed text-stage-foreground/80 md:text-lg">
            {chapter.body}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

function ClosingLayer({
  index,
  total,
  progress,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const seg = 1 / total;
  const center = (index + 0.5) * seg;
  const half = seg / 2;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));

  const opacity = useTransform(
    progress,
    [clamp(center - half), clamp(center - half * 0.4), 1],
    [0, 1, 1],
  );
  const textY = useTransform(progress, [clamp(center - half), center], ["48px", "0px"]);
  const lineScale = useTransform(
    progress,
    [clamp(center - half * 0.4), clamp(center + half * 0.4)],
    [0, 1],
  );

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 flex items-center justify-center bg-stage px-7 text-center"
      aria-hidden="true"
    >
      <motion.div style={{ y: textY }} className="max-w-3xl text-stage-foreground">
        <p className="font-body text-xs uppercase tracking-[0.36em] text-ochre">
          The Outcome
        </p>
        <motion.span
          style={{ scaleX: lineScale }}
          className="mx-auto mt-6 block h-px w-24 origin-center bg-ochre"
        />
        <blockquote className="mt-8 font-display text-2xl font-light italic leading-snug text-balance md:text-[2.6rem] md:leading-[1.18]">
          “Our work is not about fashion. It is about continuity — keeping craft
          alive, giving it a stage, and making it wearable now.”
        </blockquote>
        <p className="mt-10 font-display text-xl tracking-[0.5em] text-stage-foreground/80">
          KALAA
        </p>
      </motion.div>
    </motion.div>
  );
}

export default function StoryExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const totalLayers = chapters.length + 1; // chapters + closing
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(totalLayers - 1, Math.floor(v * totalLayers));
    setActive(i);
  });

  const railFill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  return (
    <main className="bg-stage text-stage-foreground">
      <h1 className="sr-only">
        KALAA — Birth of the Atelier: an animated story of heritage craft
      </h1>

      {/* Reduced-motion / no-JS friendly note is covered by static stacked fallback below on very small support;
          the primary experience is the pinned scroll stage. */}
      <div
        ref={containerRef}
        style={{ height: `${totalLayers * 100}vh` }}
        className="relative"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden grain">
          {chapters.map((chapter, i) => (
            <ChapterLayer
              key={chapter.kicker}
              chapter={chapter}
              index={i}
              total={totalLayers}
              progress={scrollYProgress}
            />
          ))}
          <ClosingLayer
            index={chapters.length}
            total={totalLayers}
            progress={scrollYProgress}
          />

          {/* Brand mark */}
          <div className="pointer-events-none absolute left-7 top-7 z-20 md:left-[8vw] md:top-10">
            <span className="font-display text-lg tracking-[0.42em] text-stage-foreground/90">
              KALAA
            </span>
            <span className="mt-1 block font-body text-[0.6rem] uppercase tracking-[0.3em] text-stage-foreground/50">
              Atelier of Slow Craft
            </span>
          </div>

          {/* Chapter rail */}
          <div className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-4 md:flex">
            <div className="relative h-40 w-px bg-stage-foreground/20">
              <motion.div
                style={{ height: railFill }}
                className="absolute left-0 top-0 w-px bg-ochre"
              />
            </div>
            <div className="flex flex-col gap-3">
              {Array.from({ length: totalLayers }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                    active === i
                      ? "scale-150 bg-ochre"
                      : "bg-stage-foreground/30"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Scroll hint, fades after first move */}
          <motion.div
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-stage-foreground/70"
          >
            <span className="font-body text-[0.65rem] uppercase tracking-[0.32em]">
              Scroll to unfold the story
            </span>
            {!prefersReduced && (
              <motion.span
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="block h-5 w-px bg-ochre"
              />
            )}
          </motion.div>
        </div>
      </div>
    </main>
  );
}
