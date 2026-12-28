// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SecretReveal } from "@/components/SecretReveal";

const secret = () => screen.queryByText("Jollof");
const button = () => screen.getByRole("button");

describe("SecretReveal", () => {
  beforeEach(() => {
    render(<SecretReveal>Jollof</SecretReveal>);
  });
  afterEach(cleanup);

  it("keeps the secret out of the page until held, and hides on release", () => {
    expect(document.body.innerHTML).not.toContain("Jollof");
    fireEvent.pointerDown(button(), { button: 0 });
    expect(secret()).not.toBeNull();
    fireEvent.pointerUp(button());
    expect(document.body.innerHTML).not.toContain("Jollof");
  });

  it("works with the space bar", () => {
    fireEvent.keyDown(button(), { key: " " });
    expect(secret()).not.toBeNull();
    fireEvent.keyUp(button(), { key: " " });
    expect(secret()).toBeNull();
  });

  it.each([
    ["the window loses focus", () => fireEvent.blur(window)],
    ["the tab is hidden or the phone locks", () => fireEvent(document, new Event("visibilitychange"))],
    ["the page is left", () => fireEvent(window, new Event("pagehide"))],
    ["the touch is cancelled", () => fireEvent.pointerCancel(button())],
  ])("hides when %s", (_, leave) => {
    fireEvent.pointerDown(button(), { button: 0 });
    expect(secret()).not.toBeNull();
    leave();
    expect(secret()).toBeNull();
  });

  it("has a tap option that still hides when focus is lost", () => {
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(button());
    expect(secret()).not.toBeNull();
    fireEvent.blur(window);
    expect(secret()).toBeNull();
    fireEvent.click(button());
    fireEvent.click(button());
    expect(secret()).toBeNull();
  });
});
