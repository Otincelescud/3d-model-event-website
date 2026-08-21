import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"

export default function InfoSection({
  image,
  heading,
  text,
  buttonLabel,
  buttonTo,
  eyebrow,
  imageSide = 'left', // 'left' or 'right'
}) {
    const imageFirst = imageSide === 'left';

    return (
      <section>
        {/* Full-bleed grid: the image column is 40% of the window and carries
            no side padding, so the image runs flush to whichever edge
            `imageSide` names. Its height is fixed, keeping it bounded top and
            bottom inside the section. */}
        <div
          className={cn(
            "grid items-center",
            imageFirst ? "md:grid-cols-[40%_1fr]" : "md:grid-cols-[1fr_40%]",
          )}
        >
          <div
            className={cn(
              "py-8 md:py-14",
              imageFirst ? "md:order-1" : "md:order-2",
            )}
          >
            <img
              src={image}
              alt={heading}
              loading="lazy"
              className="h-56 w-full object-cover sm:h-72 md:h-[26rem] lg:h-[30rem]"
            />
          </div>

          <div
            className={cn(
              "flex w-full flex-col items-start gap-4 px-4 py-10 text-left sm:px-6 md:mx-auto md:max-w-2xl md:px-10 md:py-14 lg:px-14",
              imageFirst ? "md:order-2" : "md:order-1",
            )}
          >
            {eyebrow && (
              <span className="text-sm font-medium tracking-widest text-primary uppercase">
                {eyebrow}
              </span>
            )}
            <h3 className="text-3xl font-semibold tracking-tight lg:text-4xl">{heading}</h3>
            <p className="text-lg text-muted-foreground lg:text-xl">{text}</p>
            <Link
              to={buttonTo}
              className="mt-2 inline-flex w-fit items-center rounded-lg bg-primary px-5 py-2.5 text-base font-medium text-primary-foreground transition-colors hover:bg-brand-600 dark:hover:bg-brand-400"
            >
              {buttonLabel}
            </Link>
          </div>
        </div>
      </section>
    )
}
