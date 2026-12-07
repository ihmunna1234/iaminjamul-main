import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import App from "@/App";

function renderAt(path: string) {
  window.history.pushState({}, "", path);
  return render(<App />);
}

describe("routing", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("renders the blog list at /blogs", async () => {
    renderAt("/blogs");
    expect(
      await screen.findByRole("heading", { name: /all articles/i })
    ).toBeInTheDocument();
  });

  it("renders the static blog post at /blog/1", async () => {
    renderAt("/blog/1");
    await waitFor(() => {
      expect(
        screen.queryByText("Blog Post Not Found")
      ).not.toBeInTheDocument();
    });
    // First static post title from src/data/blogData.ts
    expect(
      await screen.findByText("The Future of Digital Marketing in 2025")
    ).toBeInTheDocument();
  });

  it("renders 404 at an unknown path", async () => {
    renderAt("/this-page-does-not-exist");
    expect(await screen.findByText("404")).toBeInTheDocument();
  });

  it("renders 404 at /admin/job-agent — the admin section is removed", async () => {
    renderAt("/admin/job-agent");
    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(
      screen.queryByText(/Admin Access/i)
    ).not.toBeInTheDocument();
  });
});
