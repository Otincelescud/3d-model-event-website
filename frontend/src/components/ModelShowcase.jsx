import React, { useState, useEffect, useCallback } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ModelViewer from "./ModelViewer";

/**
 * ModelShowcase — homepage carousel for advertising 3D models.
 * Uses default shadcn/ui components (Card, Button, Badge) with no custom
 * theming — restyle later once a design direction is picked.
 *
 * Drop-in usage:
 *   <ModelShowcase />                      // uses built-in demo data
 *   <ModelShowcase models={fromDjango} />   // pass real data once the API is wired up
 *
 * Expected shape of each model object (matches Model3D fields):
 *   {
 *     id, name, tags: string[], size_category: 'SMALL'|'MEDIUM'|'LARGE',
 *     filament_quantity: number, footprint_size: number, thumbnail_url?: string
 *   }
 *
 * To connect to Django later:
 *   useEffect(() => {
 *     fetch('/api/models/advertising/')
 *       .then(res => res.json())
 *       .then(data => setModels(data));
 *   }, []);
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

  return (
    <section className="relative mx-auto w-full max-w-3xl px-4 pt-6 pb-4 sm:pt-8">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div className="min-w-0 text-left">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Featured Prints
          </p>
          <h2 className="truncate text-xl font-semibold sm:text-2xl">{model.name}</h2>
        </div>

        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {index + 1} / {count}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={prev}
          aria-label="Previous model"
          className="shrink-0 rounded-full"
        >
          <ChevronLeft className="size-4" />
        </Button>

        <Card className="min-w-0 flex-1">
          <CardContent className="flex flex-col items-center gap-3 px-4 py-3">
            {/* Viewer stage — keep this height modest so the next section peeks
                above the fold and the page reads as scrollable. */}
            <div className="relative h-40 w-full overflow-hidden rounded-lg bg-muted/40 sm:h-48">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,var(--color-background),transparent_70%)]"
              />
              <div className="relative flex h-full w-full items-center justify-center">
                {model.file_url ? (
                  <ModelViewer
                    url={model.file_url}
                    fallback={<PlaceholderGlyph className="size-24 text-muted-foreground" />}
                  />
                ) : (
                  <PlaceholderGlyph className="size-24 text-muted-foreground" />
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5">
              {model.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
              <Badge variant="outline">{model.size_category}</Badge>
            </div>

            <div className="flex gap-5 text-xs text-muted-foreground">
              <span>{model.filament_quantity}g filament</span>
              <span>{model.footprint_size} cm² footprint</span>
            </div>
          </CardContent>
        </Card>

        <Button
          variant="outline"
          size="icon"
          onClick={next}
          aria-label="Next model"
          className="shrink-0 rounded-full"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div className="mt-3 flex justify-center gap-1.5">
        {models.map((m, i) => (
          <button
            key={m.id}
            onClick={() => goTo(i)}
            aria-label={`Go to ${m.name}`}
            aria-current={i === index}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-5 bg-foreground" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
            }`}
          />
        ))}
      </div>

      {/* Scroll affordance: tells the visitor there is more below the fold. */}
      <a
        href="#more"
        className="mx-auto mt-4 flex w-fit flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <span>See how it works</span>
        <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" />
      </a>
    </section>
  );
}
