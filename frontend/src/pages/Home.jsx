import ModelShowcase from "@/components/ModelShowcase"
import InfoSection from "@/components/InfoSection"

export default function Home() {
    return (
      <div>
        <ModelShowcase />

        {/* Anchor target for the showcase's "scroll down" cue. */}
        <div id="more" className="scroll-mt-14">
          <InfoSection
            image="/temp_photo.jpg"
            eyebrow="Step one"
            heading="Submit Your Design"
            text="Upload your .obj model and we'll handle the printing."
            buttonLabel="Learn More"
            buttonTo="/about"
            imageSide="left"
          />
          <InfoSection
            image="/temp_photo.jpg"
            eyebrow="Step two"
            heading="Get Featured at the Expo"
            text="Bigger projects earn a stage presentation on real-world impact."
            buttonLabel="Join Now"
            buttonTo="/join"
            imageSide="right"
          />
        </div>
      </div>
    )
}
