import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "@/App";
describe("admin auth", () => {
  it("renders owner sign-in or config notice at /admin, no sign-up", async () => {
    window.history.pushState({}, "", "/admin");
    render(<App />);
    expect(await screen.findByText(/Owner sign in|Supabase is not configured/i)).toBeInTheDocument();
    expect(screen.queryByText(/sign up|create account/i)).not.toBeInTheDocument();
  });
});
