import { Link } from "react-router-dom"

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

    const picture = (
      <div className="w-full md:w-1/2">
        <img
          src={image}
          alt={heading}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-xl object-cover ring-1 ring-foreground/10"
        />
      </div>
    );

    return (
      <section className="border-t">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-14 sm:px-6 md:flex-row md:gap-12">
          {imageFirst && picture}

          <div className="flex w-full flex-col items-start gap-3 text-left md:w-1/2">
            {eyebrow && (
              <span className="text-xs font-medium tracking-widest text-primary uppercase">
                {eyebrow}
              </span>
            )}
            <h3 className="text-2xl font-semibold tracking-tight">{heading}</h3>
            <p className="text-muted-foreground">{text}</p>
            <Link
              to={buttonTo}
              className="mt-2 inline-flex w-fit items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-600 dark:hover:bg-brand-400"
            >
              {buttonLabel}
            </Link>
          </div>

          {!imageFirst && picture}
        </div>
      </section>
    )
}
