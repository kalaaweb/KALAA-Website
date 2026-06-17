import { createFileRoute } from "@tanstack/react-router";
import StoryExperience from "@/components/StoryExperience";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KALAA — Birth of the Atelier" },
      {
        name: "description",
        content:
          "An animated story of slow craft: KALAA's atelier where artisans dye, weave and embroider heritage into contemporary cloth.",
      },
      { property: "og:title", content: "KALAA — Birth of the Atelier" },
      {
        property: "og:description",
        content:
          "Scroll through the story of an atelier keeping craft alive — meaning over garments, technique as a language we wear.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return <StoryExperience />;
}
