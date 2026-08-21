import { Suspense, lazy, useState, useEffect, useCallback } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// three.js is ~1MB of the bundle — keep it out of the initial page load, but
// start pulling it in as soon as the showcase mounts (see the warm-up effect
// below) rather than waiting for the first card to need it.
const loadViewerChunk = () => import("./ModelViewer");
const loadLoaderChunk = () => import("@/lib/modelLoader");
const ModelViewer = lazy(loadViewerChunk);

/**
 * ModelShowcase — homepage carousel for advertising 3D models.
 *
 * Layout: a wide landscape stage acts as the hero, with the neighbouring models
 * peeking in at both edges so it reads as a browsable set. Only the model's
 * name sits below the stage — everything else about it stays out of the way.
 *
 * Drop-in usage:
 *   <ModelShowcase />                      // uses built-in demo data
 *   <ModelShowcase models={fromDjango} />   // pass real data once the API is wired up
 *
 * Expected shape of each model object (matches Model3D fields):
 *   {
 *     id, name, tags: string[], size_category: 'SMALL'|'MEDIUM'|'LARGE',
 *     filament_quantity: number, footprint_size: number, file_url?: string
 *   }
 */

const DEMO_MODELS = [
  {
    id: 1,
    name: "Planetary Gearbox Housing",
    tags: ["Gear", "Enclosure"],
    size_category: "MEDIUM",
    filament_quantity: 42,
    footprint_size: 64,
  },
  {
    id: 2,
    name: "Articulated Robot Gripper",
    tags: ["Gripper", "Robot Arm"],
    size_category: "SMALL",
    filament_quantity: 18,
    footprint_size: 30,
  },
  {
    id: 3,
    name: "Servo Mount Bracket",
    tags: ["Bracket", "Servo Mount"],
    size_category: "SMALL",
    filament_quantity: 11,
    footprint_size: 22,
  },
  {
    id: 4,
    name: "Miniature Oak Leaf",
    tags: ["Plant", "Miniature"],
    size_category: "SMALL",
    filament_quantity: 6,
    footprint_size: 14,
  },
  {
    id: 5,
    name: "Desk Cable Organizer",
    tags: ["Organizer", "Cable Clip"],
    size_category: "MEDIUM",
    filament_quantity: 35,
    footprint_size: 58,
  },
];

// One copy of the list either side of the real one, so the carousel edges
// are never empty. See the track below.
const REPEATS = [-1, 0, 1];

// Placeholder graphic until a real .obj thumbnail/render is wired up.
function PlaceholderGlyph({ className = "" }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <polygon points="100,20 175,60 175,140 100,180 25,140 25,60" strokeWidth="1.25" />
      <line x1="100" y1="20" x2="100" y2="100" strokeOpacity="0.5" />
      <line x1="25" y1="60" x2="100" y2="100" strokeOpacity="0.5" />
      <line x1="175" y1="60" x2="100" y2="100" strokeOpacity="0.5" />
      <line x1="100" y1="100" x2="100" y2="180" strokeOpacity="0.5" />
      <circle cx="100" cy="100" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function ModelShowcase({ models: initialModels = DEMO_MODELS }) {
  const [models, setModels] = useState(initialModels);
  const [index, setIndex] = useState(0);
  const count = models.length;

  useEffect(() => {
    fetch('http://localhost:8000/api/models/advertising/')
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) setModels(data);
      });
  }, []);

  // Warm the three.js chunks in parallel with the fetch above. Without this
  // the browser only discovers them once a card renders, so the download of
  // ~1MB of JavaScript queues behind the API round trip instead of overlapping
  // with it.
  useEffect(() => {
    loadViewerChunk();
    loadLoaderChunk();
  }, []);

  // Fetch and parse the model on screen, then its two neighbours, so stepping
  // through the carousel shows a model that is already loaded rather than a
  // placeholder. They go one at a time: the visible card should not be racing
  // its neighbours for bandwidth or main-thread parse time.
  useEffect(() => {
    let cancelled = false;
    const order = [...new Set(
      [index, index + 1, index - 1]
        .map((i) => models[((i % count) + count) % count]?.file_url)
        .filter(Boolean)
    )];

    loadLoaderChunk().then(async ({ preloadModel, retainModels }) => {
      // Free whatever fell out of the window before pulling anything new in,
      // so only these three are ever resident. The cards holding the dropped
      // models have already unmounted by the time this effect runs.
      retainModels(order);

      for (const url of order) {
        if (cancelled) return;
        await preloadModel(url).catch(() => {});
      }
    });

    return () => {
      cancelled = true;
    };
  }, [models, index, count]);

  const goTo = useCallback(
    (next) => setIndex(((next % count) + count) % count),
    [count]
  );
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [prev, next]);

  if (count === 0) return null;
  const model = models[index];
  const activePosition = count + index;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-6 pb-5">
      {/* Carousel viewport. The stage is sized in svh so the card fills most of
          the screen while still leaving the next section peeking above the
          fold, and --card-w derives from it to keep the card landscape at every
          size without ever outgrowing the viewport. */}
      <div
        className="relative mx-auto h-(--stage-h) [--card-w:min(calc(var(--stage-h)*1.9),88vw)] [--gap:1.25rem] [--stage-h:clamp(260px,52svh,440px)]"
      >
        <div className="h-full overflow-hidden">
          <div
            className="flex h-full items-center gap-(--gap) ps-[calc(50%-var(--card-w)/2)] transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{
              transform: `translateX(calc(-1 * ${count + index} * (var(--card-w) + var(--gap))))`,
            }}
          >
            {/* The list is rendered three times so there is always a card
                peeking in on both edges, including at the first and last
                index. Only the middle copy is the "real" selectable one. */}
            {REPEATS.flatMap((copy) =>
              models.map((m, i) => {
              // Position in the flattened, tripled track. The active card sits
              // in the middle copy, so its on-screen neighbours are simply the
              // entries either side of it — which may live in a neighbouring
              // copy when the selection is at the start or end of the list.
              const position = (copy + 1) * count + i;
              const isActive = position === activePosition;
              const isLive = Math.abs(position - activePosition) <= 1;
              return (
                <div
                  key={`${copy}:${m.id}`}
                  aria-hidden={!isActive}
                  onClick={isActive ? undefined : () => goTo(i)}
                  className={`relative h-full w-(--card-w) shrink-0 overflow-hidden rounded-2xl bg-card ring-1 transition-all duration-500 motion-reduce:transition-none ${
                    isActive
                      ? "scale-100 opacity-100 shadow-xl shadow-brand-900/10 ring-foreground/10"
                      : "scale-[0.92] cursor-pointer opacity-45 ring-foreground/5 hover:opacity-70"
                  }`}
                >
                  {/* Navy wash so the stage reads as a lit display case. */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-b from-brand-50 to-card dark:from-brand-900/50 dark:to-card"
                  />

                  <div className="relative flex h-full w-full items-center justify-center p-6">
                    {isLive && m.file_url ? (
                      // The pulsing glyph stands in while the chunk and the
                      // model are still on their way.
                      <Suspense
                        fallback={
                          <PlaceholderGlyph className="size-36 animate-pulse text-brand-300 motion-reduce:animate-none dark:text-brand-700" />
                        }
                      >
                        <ModelViewer
                          url={m.file_url}
                          active={isActive}
                          fallback={
                            <PlaceholderGlyph className="size-36 animate-pulse text-brand-300 motion-reduce:animate-none dark:text-brand-700" />
                          }
                        />
                      </Suspense>
                    ) : (
                      <PlaceholderGlyph className="size-36 text-brand-300 dark:text-brand-700" />
                    )}
                  </div>
                </div>
              );
              })
            )}
          </div>
        </div>

        {/* Edge fades — soften where the peeking neighbours get cropped. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r from-background to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-background to-transparent"
        />

        <Button
          variant="outline"
          size="icon"
          onClick={prev}
          aria-label="Previous model"
          className="absolute top-1/2 left-0 z-10 -translate-y-1/2 rounded-full bg-background/70 shadow-md backdrop-blur-sm sm:-left-2"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={next}
          aria-label="Next model"
          className="absolute top-1/2 right-0 z-10 -translate-y-1/2 rounded-full bg-background/70 shadow-md backdrop-blur-sm sm:-right-2"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {/* Only the name lives under the stage — the model itself is the point. */}
      <h2 className="mt-4 text-center text-xl font-semibold tracking-tight sm:text-2xl">
        {model.name}
      </h2>

      <div className="mt-4 flex justify-center gap-1.5">
        {models.map((m, i) => (
          <button
            key={m.id}
            onClick={() => goTo(i)}
            aria-label={`Go to ${m.name}`}
            aria-current={i === index}
            className={`h-1.5 rounded-full transition-all ${
              i === index
                ? "w-5 bg-primary"
                : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
            }`}
          />
        ))}
      </div>

      {/* Scroll affordance: tells the visitor there is more below the fold. */}
      <a
        href="#more"
        className="mx-auto mt-4 flex w-fit flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
      >
        <span>See how it works</span>
        <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" />
      </a>
    </section>
  );
}
