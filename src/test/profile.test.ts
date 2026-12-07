import { describe, expect, it, vi, beforeEach } from "vitest";
const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  single: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
import { readOwnProfile, updateOwnProfile } from "@/data/profile";
beforeEach(() => {
  vi.resetAllMocks();
  const chain = { select: mocks.select, update: mocks.update, eq: mocks.eq, single: mocks.single };
  mocks.from.mockReturnValue(chain);
  mocks.select.mockReturnValue(chain);
  mocks.update.mockReturnValue(chain);
  mocks.eq.mockReturnValue(chain);
  mocks.single.mockResolvedValue({
    data: { id: "owner-a", display_name: "Glow shopper" },
    error: null,
  });
});
describe("Profile ownership", () => {
  it("reads only the signed-in owner's profile", async () => {
    await readOwnProfile("owner-a");
    expect(mocks.eq).toHaveBeenCalledWith("id", "owner-a");
  });
  it("updates only the owner and never changes profile identity", async () => {
    await updateOwnProfile("owner-a", "Glow shopper");
    expect(mocks.eq).toHaveBeenCalledWith("id", "owner-a");
    expect(mocks.update).toHaveBeenCalledWith({ display_name: "Glow shopper" });
  });
});
