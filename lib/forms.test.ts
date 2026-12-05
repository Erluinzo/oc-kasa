import { describe, expect, it } from "vitest";
import { safeNext } from "./forms";

describe("safeNext", () => {
  it.each([
    ["//other-site.com", "/"],
    ["/\\other-site.com", "/"],
    ["/\t/other-site.com", "/"],
    ["/.//other-site.com", "/"],
    ["https://other-site.com/", "/"],
    ["javascript:alert(1)", "/"],
    [42, "/"],
    [undefined, "/"],
    //the login and sign-up pages would send a logged-in user back to themselves
    ["/connexion", "/"],
    ["/connexion?next=/messagerie", "/"],
    ["/inscription/", "/"],
    ["/messagerie?avec=2#x", "/messagerie?avec=2#x"],
    ["/connexion-aide", "/connexion-aide"],
  ])("gives %j → %j", (next, expected) => {
    expect(safeNext(next)).toBe(expected);
  });
});
