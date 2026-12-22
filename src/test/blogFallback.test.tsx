import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useBlogPosts, useBlogPost } from "@/hooks/useBlogPosts";
import { blogPosts as staticBlogPosts } from "@/data/blogData";

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("blog fallback (Supabase not configured in tests)", () => {
  it("useBlogPosts returns the static posts", async () => {
    const { result } = renderHook(() => useBlogPosts(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(staticBlogPosts.length);
    expect(result.current.data?.[0].title).toBe(staticBlogPosts[0].title);
  });

  it("useBlogPost('1') returns the static post", async () => {
    const { result } = renderHook(() => useBlogPost("1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe("1");
    expect(result.current.data?.title).toBe(staticBlogPosts.find((p) => p.id === "1")?.title);
  });

  it("useBlogPost with an unknown id returns null", async () => {
    const { result } = renderHook(() => useBlogPost("no-such-id"), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });
});
