import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import FavoriteButton from "./FavoriteButton";
import { FavoritesProvider, useFavorites } from "./Favorites";

function renderCards() {
  return render(
    <FavoritesProvider>
      <FavoriteButton id="c67ab8a7" title="Appartement cosy" />
      <FavoriteButton id="b9123946" title="Studio de charme" />
    </FavoritesProvider>,
  );
}

//shows how many favorites there are, read from the shared Context
function Count() {
  const { favorites } = useFavorites();
  return <p>{favorites.length} favoris</p>;
}

afterEach(() => localStorage.clear());

describe("Favorites", () => {
  it("starts with no favorite", () => {
    renderCards();
    expect(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Favori : Studio de charme", pressed: false })).toBeInTheDocument();
  });

  it("adds a property to the favorites and saves it", async () => {
    renderCards();
    await userEvent.click(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: false }));
    const heart = screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: true });
    //the heart turns red (CSS of aria-pressed="true")
    expect(heart).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Favori : Studio de charme" })).toHaveAttribute("aria-pressed", "false");
    expect(localStorage.getItem("kasa-favorites")).toBe('["c67ab8a7"]');
  });

  it("removes a favorite with a second click", async () => {
    renderCards();
    const heart = screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: false });
    await userEvent.click(heart);
    await userEvent.click(heart);
    expect(heart).toHaveAttribute("aria-pressed", "false");
    expect(localStorage.getItem("kasa-favorites")).toBe("[]");
  });

  it("keeps the other favorites", async () => {
    renderCards();
    await userEvent.click(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: false }));
    await userEvent.click(screen.getByRole("button", { name: "Favori : Studio de charme", pressed: false }));
    await userEvent.click(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: true }));
    expect(localStorage.getItem("kasa-favorites")).toBe('["b9123946"]');
    expect(screen.getByRole("button", { name: "Favori : Studio de charme", pressed: true })).toBeInTheDocument();
  });

  it("reads the favorites saved by an earlier visit", () => {
    localStorage.setItem("kasa-favorites", '["b9123946"]');
    renderCards();
    expect(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Favori : Studio de charme", pressed: true })).toBeInTheDocument();
  });

  it("shares the favorites with the other components", async () => {
    render(
      <FavoritesProvider>
        <FavoriteButton id="c67ab8a7" title="Appartement cosy" />
        <Count />
      </FavoritesProvider>,
    );
    expect(screen.getByText("0 favoris")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Favori : Appartement cosy", pressed: false }));
    expect(screen.getByText("1 favoris")).toBeInTheDocument();
  });

  it("starts again with no favorite when the saved text is broken", async () => {
    //new copies of the modules: the "already written" memory of Favorites.tsx starts empty,
    //whatever the tests before wrote
    vi.resetModules();
    const fresh = await import("./Favorites");
    const { default: FreshButton } = await import("./FavoriteButton");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    localStorage.setItem("kasa-favorites", "{broken");
    const { rerender } = render(
      <fresh.FavoritesProvider>
        <FreshButton id="c67ab8a7" title="Appartement cosy" />
        <FreshButton id="b9123946" title="Studio de charme" />
      </fresh.FavoritesProvider>,
    );
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(2);
    //written once in the console, not again on each new render
    rerender(
      <fresh.FavoritesProvider>
        <FreshButton id="c67ab8a7" title="Appartement cosy" />
      </fresh.FavoritesProvider>,
    );
    expect(log).toHaveBeenCalledTimes(1);
  });

  it("follows the favorites changed in another tab", () => {
    renderCards();
    //the other tab writes the storage, then the browser sends a "storage" event to this tab
    act(() => {
      localStorage.setItem("kasa-favorites", '["b9123946"]');
      window.dispatchEvent(new StorageEvent("storage", { key: "kasa-favorites" }));
    });
    expect(screen.getByRole("button", { name: "Favori : Studio de charme", pressed: true })).toBeInTheDocument();
  });

  it("works with no favorite when the storage is blocked", async () => {
    //new copies of the modules, like the broken text test: the "already written" memory starts empty
    vi.resetModules();
    const fresh = await import("./Favorites");
    const { default: FreshButton } = await import("./FavoriteButton");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });
    render(
      <fresh.FavoritesProvider>
        <FreshButton id="c67ab8a7" title="Appartement cosy" />
        <FreshButton id="b9123946" title="Studio de charme" />
      </fresh.FavoritesProvider>,
    );
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(2);
    expect(log).toHaveBeenCalled();
  });

  it("needs the provider", () => {
    //no error text in the test output
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Count />)).toThrow("useFavorites must be used inside FavoritesProvider");
  });
});
