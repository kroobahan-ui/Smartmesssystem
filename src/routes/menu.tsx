import { createFileRoute } from "@tanstack/react-router";
import { Footer, TopBar } from "@/components/mess/ui";
import { PsgWeeklyMenuBoard } from "@/components/mess/psg-weekly-menu";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Weekly Menu — Smart Mess System" },
      {
        name: "description",
        content:
          "Hostel mess weekly menu grouped by day and meal timings, with veg and non-veg options called out.",
      },
      { property: "og:title", content: "Weekly Menu — Smart Mess System" },
      {
        property: "og:description",
        content: "See this week's hostel mess menu by day, meal slot, and veg or non-veg choice.",
      },
    ],
  }),
  component: WeeklyMenuPage,
});

function WeeklyMenuPage() {
  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PsgWeeklyMenuBoard />
      </main>
      <Footer />
    </div>
  );
}
