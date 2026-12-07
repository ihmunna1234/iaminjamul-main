import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { ContactSection } from "@/components/sections/ContactSection";

describe("ContactSection (Web3Forms)", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("VITE_WEB3FORMS_ACCESS_KEY", "test-key-123");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function fillAndSubmit() {
    render(<ContactSection />);
    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: "Test Person" },
    });
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^subject$/i), {
      target: { value: "Project Inquiry" },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "Hello, test message" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));
  }

  it("posts the form to Web3Forms with the env key and clears the form on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    await fillAndSubmit();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.web3forms.com/submit");
    expect(init.method).toBe("POST");
    const body = JSON.parse(String(init.body));
    expect(body.access_key).toBe("test-key-123");
    expect(body.name).toBe("Test Person");
    expect(body.email).toBe("test@example.com");
    expect(body.subject).toBe("Project Inquiry");
    expect(body.message).toBe("Hello, test message");

    // Form is cleared after a successful send
    await waitFor(() =>
      expect(
        (screen.getByLabelText(/your name/i) as HTMLInputElement).value
      ).toBe("")
    );
  });

  it("keeps the form values when the submission fails", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: false }),
    });

    await fillAndSubmit();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(
      (screen.getByLabelText(/your name/i) as HTMLInputElement).value
    ).toBe("Test Person");
    expect(
      screen.getByRole("button", { name: /send message/i })
    ).not.toBeDisabled();
  });
});
