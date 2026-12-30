import { beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  order: vi.fn(),
  range: vi.fn(),
  update: vi.fn(),
  single: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: m.from } }));
import { readOwnAdminRole, readApplicationsForReview, reviewApplication } from "@/data/admin";
beforeEach(() => {
  vi.resetAllMocks();
  const chain = {
    select: m.select,
    eq: m.eq,
    maybeSingle: m.maybeSingle,
    order: m.order,
    range: m.range,
    update: m.update,
    single: m.single,
  };
  for (const fn of [m.from, m.select, m.eq, m.order, m.update]) fn.mockReturnValue(chain);
  m.single.mockResolvedValue({ data: { id: "a", status: "approved" }, error: null });
});
describe("Secure application review", () => {
  it("reads only the current user's stored admin role", async () => {
    m.maybeSingle.mockResolvedValue({ data: { role: "admin" }, error: null });
    expect(await readOwnAdminRole("owner-id")).toBe(true);
    expect(m.eq).toHaveBeenCalledWith("user_id", "owner-id");
    expect(m.eq).toHaveBeenCalledWith("role", "admin");
    m.maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await readOwnAdminRole("other-id")).toBe(false);
  });
  it.each(["approved", "rejected"] as const)(
    "reviews only the selected application as %s",
    async (status) => {
      await reviewApplication("a", status);
      expect(m.update).toHaveBeenCalledWith({ status });
      expect(m.eq).toHaveBeenCalledWith("id", "a");
    },
  );
  it("rejects invalid review statuses", async () => {
    await expect(reviewApplication("a", "admin" as "approved")).rejects.toThrow();
    expect(m.update).not.toHaveBeenCalled();
  });
  it("filters and pages reviews in the database", async () => {
    m.range.mockResolvedValue({ data: [{ id: "a" }], count: 21, error: null });
    expect(await readApplicationsForReview("pending", 2)).toEqual({
      rows: [{ id: "a" }],
      count: 21,
    });
    expect(m.eq).toHaveBeenCalledWith("status", "pending");
    expect(m.range).toHaveBeenCalledWith(20, 39);
  });
});
