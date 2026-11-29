import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { FavoritesProvider } from "@/components/Favorites";
import type { Property } from "@/lib/api";
import FavoriteList from "./FavoriteList";

const property = (id: string, title: string): Property => ({
  id,
  slug: title.toLowerCase().replace(/ /g, "-"),
  title,
  description: "",
  cover: "https://s3-eu-west-1.amazonaws.com/course.oc-static.com/projects/front-end-kasa-project/cover.jpg",
  location: "Paris",
  price_per_night: 100,
  rating_avg: 4,
  ratings_count: 1,
  host: { id: 1, name: "Nathalie Jean", picture: null },
});

const properties = [property("a1", "Appartement cosy"), property("b2", "Studio de charme"), property("c3", "Loft")];

function renderPage() {
  render(
    <FavoritesProvider>
      <FavoriteList properties={properties} />
    </FavoritesProvider>,
  );
}

afterEach(() => localStorage.clear());

describe("FavoriteList", () => {
  it("shows only the favorite properties", () => {
    localStorage.setItem("kasa-favorites", '["c3","a1"]');
    renderPage();
    const titles = screen.getAllByRole("heading").map((h) => h.textContent);
    expect(titles).toEqual(["Appartement cosy", "Loft"]);
  });

  it("forgets a saved id that is no longer a property", () => {
    localStorage.setItem("kasa-favorites", '["old","b2"]');
    renderPage();
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  it("takes the card away when its heart is clicked", async () => {
    localStorage.setItem("kasa-favorites", '["a1","b2"]');
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Retirer Appartement cosy des favoris" }));
    expect(screen.queryByText("Appartement cosy")).not.toBeInTheDocument();
    expect(screen.getByText("Studio de charme")).toBeInTheDocument();
  });

  it("says when there is no favorite", () => {
    renderPage();
    expect(screen.getByText(/Vous n’avez pas encore de favori/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les logements" })).toHaveAttribute("href", "/#logements");
  });
});
