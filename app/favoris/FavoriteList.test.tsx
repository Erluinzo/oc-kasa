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

  it("ignores a saved id that is no longer a property", () => {
    localStorage.setItem("kasa-favorites", '["old","b2"]');
    renderPage();
    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Studio de charme"]);
  });

  it("takes the card away when its heart is clicked", async () => {
    localStorage.setItem("kasa-favorites", '["a1","b2"]');
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: true }));
    expect(screen.queryByText("Appartement cosy")).not.toBeInTheDocument();
    expect(screen.getByText("Studio de charme")).toBeInTheDocument();
    //the focus goes to the next heart, and a screen reader says what happened
    expect(screen.getByRole("button", { name: "Favori : Studio de charme", pressed: true })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Logement retiré des favoris : Appartement cosy");
  });

  it("gives the focus to the link of the empty page when the last card goes", async () => {
    localStorage.setItem("kasa-favorites", '["a1"]');
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: true }));
    expect(screen.getByRole("link", { name: "Voir les logements" })).toHaveFocus();
  });

  it("says when there is no favorite", () => {
    renderPage();
    expect(screen.getByText(/Vous n’avez pas encore de favori/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les logements" })).toHaveAttribute("href", "/#logements");
  });
});
