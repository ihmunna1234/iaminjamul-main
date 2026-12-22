import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ContactSection } from "@/components/sections/ContactSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { PhotoGallerySection } from "@/components/sections/PhotoGallerySection";
import { ErrorBoundary } from "@/components/ErrorBoundary";

describe("ContactSection hardening", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function fillValid() {
    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: "  Test Person  " },
    });
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: "  test@example.com  " },
    });
    fireEvent.change(screen.getByLabelText(/^subject$/i), {
      target: { value: "  Project Inquiry  " },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "  Hello, test message  " },
    });
  }

  it("blocks submission and explains when the access key is missing", async () => {
    vi.stubEnv("VITE_WEB3FORMS_ACCESS_KEY", "");
    render(<ContactSection />);
    fillValid();
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(await screen.findByText(/not configured right now/i)).toBeInTheDocument();
    // Values are kept so the visitor can copy them into an email.
    expect((screen.getByLabelText(/your name/i) as HTMLInputElement).value).toContain(
      "Test Person"
    );
  });

  it("shows inline errors and does not fetch for invalid input", async () => {
    vi.stubEnv("VITE_WEB3FORMS_ACCESS_KEY", "test-key-123");
    render(<ContactSection />);
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/your email/i)).toHaveAttribute("aria-invalid", "true");
  });

  it("trims values before sending", async () => {
    vi.stubEnv("VITE_WEB3FORMS_ACCESS_KEY", "test-key-123");
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    render(<ContactSection />);
    fillValid();
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const body = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(body.name).toBe("Test Person");
    expect(body.email).toBe("test@example.com");
    expect(body.message).toBe("Hello, test message");
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it("silently drops submissions that fill the honeypot", async () => {
    vi.stubEnv("VITE_WEB3FORMS_ACCESS_KEY", "test-key-123");
    const { container } = render(<ContactSection />);
    fillValid();
    const honeypot = container.querySelector('input[name="botcheck"]');
    expect(honeypot).not.toBeNull();
    fireEvent.change(honeypot as HTMLInputElement, { target: { value: "spam" } });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() =>
      expect((screen.getByLabelText(/your name/i) as HTMLInputElement).value).toBe("")
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("keyboard access", () => {
  it("certification cards open with Enter", async () => {
    render(<CertificationsSection />);
    const card = screen.getByRole("button", {
      name: /view details for aws certified solutions architect/i,
    });
    fireEvent.keyDown(card, { key: "Enter" });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("gallery tiles open a modal dialog with Space and close with Escape", async () => {
    render(<PhotoGallerySection />);
    const tile = screen.getAllByRole("button", { name: /^view photo:/i })[0];
    tile.focus();
    fireEvent.keyDown(tile, { key: " " });

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    // Focus moves into the dialog (close button).
    expect(screen.getByRole("button", { name: /close gallery/i })).toHaveFocus();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    // Focus returns to the tile that opened it.
    expect(tile).toHaveFocus();
  });
});

describe("ErrorBoundary", () => {
  it("shows a recoverable fallback instead of a blank page", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const Boom = () => {
      throw new Error("boom");
    };
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reload page/i })).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
