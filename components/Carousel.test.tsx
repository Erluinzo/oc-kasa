import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Carousel from "./Carousel";

const pictures = ["/photo-1.jpg", "/photo-2.jpg", "/photo-3.jpg", "/photo-4.jpg", "/photo-5.jpg"];

//hidden photos are aria-hidden, so getByRole("img") only finds the photo that is shown
const shownPhoto = () => screen.getByRole("img").getAttribute("alt");

describe("Carousel", () => {
  it("shows the first photo and the counter 1/5", () => {
    render(<Carousel pictures={pictures} title="Loft" />);
    expect(shownPhoto()).toBe("Loft, photo 1");
    expect(screen.getByText("1/5")).toBeInTheDocument();
    expect(screen.getByText("Photo 1 sur 5")).toBeInTheDocument();
  });

  it("shows the next photo with the next arrow", async () => {
    render(<Carousel pictures={pictures} title="Loft" />);
    await userEvent.click(screen.getByRole("button", { name: "Photo suivante" }));
    expect(shownPhoto()).toBe("Loft, photo 2");
    expect(screen.getByText("2/5")).toBeInTheDocument();
  });

  it("goes from the first photo to the last one with the previous arrow", async () => {
    render(<Carousel pictures={pictures} title="Loft" />);
    await userEvent.click(screen.getByRole("button", { name: "Photo précédente" }));
    expect(shownPhoto()).toBe("Loft, photo 5");
    expect(screen.getByText("5/5")).toBeInTheDocument();
  });

  it("goes from the last photo back to the first one with the next arrow", async () => {
    render(<Carousel pictures={pictures} title="Loft" />);
    const next = screen.getByRole("button", { name: "Photo suivante" });
    for (let i = 0; i < 5; i++) await userEvent.click(next);
    expect(shownPhoto()).toBe("Loft, photo 1");
  });

  it("shows the photo of the small photo that is clicked", async () => {
    const { container } = render(<Carousel pictures={pictures} title="Loft" />);
    const thumb = screen.getByRole("button", { name: "Voir la photo 4" });
    await userEvent.click(thumb);
    expect(shownPhoto()).toBe("Loft, photo 4");
    expect(thumb).toHaveAttribute("aria-current", "true");
    //the shown slide, and only this one, has the class that makes it visible (fade in)
    expect(screen.getByRole("img").parentElement?.className).toMatch(/active/);
    expect(container.querySelectorAll('[class*="active"]')).toHaveLength(1);
  });

  it("puts in the page only the shown photos and their neighbours", async () => {
    const { container } = render(<Carousel pictures={pictures} title="Loft" />);
    const photos = () => [...container.querySelectorAll('img[alt^="Loft"]')].map((img) => img.getAttribute("alt"));
    //photo 1, its next one (2) and its previous one (5, the loop)
    expect(photos()).toEqual(["Loft, photo 1", "Loft, photo 2", "Loft, photo 5"]);
    await userEvent.click(screen.getByRole("button", { name: "Photo suivante" }));
    //photo 1 stays (it fades out), photo 3 comes as the next one; photo 4 is still not loaded
    expect(photos()).toEqual(["Loft, photo 1", "Loft, photo 2", "Loft, photo 3", "Loft, photo 5"]);
  });

  it("works with the keyboard", async () => {
    render(<Carousel pictures={pictures} title="Loft" />);
    //Tab goes to the first button (previous arrow), Enter clicks it
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Photo précédente" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(shownPhoto()).toBe("Loft, photo 5");
    //arrow keys inside the carousel, with the loop
    await userEvent.keyboard("{ArrowRight}");
    expect(shownPhoto()).toBe("Loft, photo 1");
    await userEvent.keyboard("{ArrowRight}");
    expect(shownPhoto()).toBe("Loft, photo 2");
    await userEvent.keyboard("{ArrowLeft}");
    expect(shownPhoto()).toBe("Loft, photo 1");
  });

  it("shows at most 4 small photos", () => {
    render(<Carousel pictures={[...pictures, "/photo-6.jpg"]} title="Loft" />);
    const thumbs = screen.getAllByRole("button", { name: /^Voir la photo/ });
    //photos 2 to 5 (the first one is the big photo, the 6th is only in the carousel)
    expect(thumbs.map((thumb) => thumb.getAttribute("aria-label"))).toEqual([
      "Voir la photo 2",
      "Voir la photo 3",
      "Voir la photo 4",
      "Voir la photo 5",
    ]);
  });

  it("has no arrows, no counter and no small photos with one photo", () => {
    render(<Carousel pictures={["/photo-1.jpg"]} title="Loft" />);
    expect(shownPhoto()).toBe("Loft, photo 1");
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryByText("1/1")).not.toBeInTheDocument();
  });
});
