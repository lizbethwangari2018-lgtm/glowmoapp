import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const auth = vi.hoisted(() => ({
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: vi.fn() } } }));
import { AuthForm } from "@/components/glowmo/auth-form";
afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
});
describe("Account access", () => {
  it("signs up with a same-origin confirmation return and does not sign in an unconfirmed user", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<AuthForm />);
    fireEvent.click(screen.getByRole("button", { name: "Sign up", exact: true }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "shopper@example.com" } });
    fireEvent.change(screen.getByLabelText(/Password/), {
      target: { value: "strong-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() =>
      expect(auth.signUp).toHaveBeenCalledWith({
        email: "shopper@example.com",
        password: "strong-password-123",
        options: { emailRedirectTo: window.location.origin },
      }),
    );
    await screen.findByRole("status");
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });
  it("submits email and password for sign-in", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null });
    render(<AuthForm />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "shopper@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "strong-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in with email" }));
    await waitFor(() =>
      expect(auth.signInWithPassword).toHaveBeenCalledWith({
        email: "shopper@example.com",
        password: "strong-password-123",
      }),
    );
  });
  it("sends recovery to the public password-reset page", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<AuthForm />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "shopper@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() =>
      expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("shopper@example.com", {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    );
  });
});
