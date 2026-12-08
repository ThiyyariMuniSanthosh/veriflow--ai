import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axe from "axe-core";
import { AuthProvider } from "../context/AuthContext";
import { LandingPage } from "../pages/LandingPage";
import { AuthPage } from "../pages/AuthPage";

describe("VERIFLOW Frontend & Accessibility Smoke Tests", () => {
  it("renders the current VERIFLOW landing content with zero axe-core critical violations", async () => {
    const { container } = render(
      <AuthProvider>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByRole("heading", { name: /Confidence is good\. Evidence is better\./i })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Six ways to look closer/i })).toBeTruthy();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } }, // jsdom lacks computed CSS layout
    });
    expect(results.violations).toEqual([]);
  });

  it("renders AuthPage form fields with accessible labels", async () => {
    const { container } = render(
      <AuthProvider>
        <MemoryRouter>
          <AuthPage />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByLabelText(/Email address/i)).toBeTruthy();
    expect(screen.getByLabelText(/Password/i)).toBeTruthy();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
