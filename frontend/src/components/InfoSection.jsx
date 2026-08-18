import { Link } from "react-router-dom"

export default function InfoSection({
  image,
  heading,
  text,
  buttonLabel,
  buttonTo,
  imageSide = 'left', // 'left' or 'right'
}) {
    const imageFirst = imageSide === 'left';

    return (
      <section className="flex flex-col md:flex-row items-center gap-8 py-16 px-6 max-w-5xl mx-auto">
        {imageFirst && (
        <div className="flex-1 md:w-1/2 md:flex-none">
            <img src={image} alt={heading} className="w-full h-auto rounded-lg" />
        </div>
        )}

        <div className="flex-1 flex flex-col gap-4">
        <h3 className="text-2xl font-semibold">{heading}</h3>
        <p className="text-muted-foreground">{text}</p>
        <Link
            to={buttonTo}
            className="inline-block w-fit px-5 py-2 rounded-md bg-primary text-primary-foreground font-medium"
        >
            {buttonLabel}
        </Link>
        </div>

        {!imageFirst && (
        <div className="flex-1 md:w-1/2 md:flex-none">
            <img src={image} alt={heading} className="w-full h-auto rounded-lg" />
        </div>
        )}
      </section>
    )
}