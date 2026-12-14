import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  single: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
import { applicationSchema, readOwnApplication, saveOwnApplication } from "@/data/applications";
const owner = "5967f9e2-6650-43fe-81a1-1cce682ff1c7";
const input = {
  business_name: "Glow Studio",
  business_type: "salon",
  city: "Atlanta",
  zip: "30303",
  services: [{ name: "Nails", starting_price: 35 }],
  bio: "Nail care and beauty services.",
  email: "studio@example.com",
  phone: "",
  website: "",
  instagram: "",
};
beforeEach(() => {
  vi.resetAllMocks();
  const chain = {
    select: mocks.select,
    eq: mocks.eq,
    maybeSingle: mocks.maybeSingle,
    single: mocks.single,
    insert: mocks.insert,
    update: mocks.update,
  };
  for (const fn of [mocks.from, mocks.select, mocks.eq, mocks.insert, mocks.update])
    fn.mockReturnValue(chain);
  mocks.single.mockResolvedValue({ data: { id: "application-a", status: "pending" }, error: null });
  mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
});
describe("Business applications", () => {
  it("submits all business details and leaves pending status to the database", async () => {
    const saved = await saveOwnApplication(owner, {
      ...input,
      status: "approved",
      user_id: "other-owner",
    });
    expect(mocks.insert).toHaveBeenCalledWith({ ...input, user_id: owner });
    expect(saved.status).toBe("pending");
  });
  it("reads only the applicant's own application", async () => {
    await readOwnApplication(owner);
    expect(mocks.eq).toHaveBeenCalledWith("user_id", owner);
  });
  it("preserves approved status when changing name, bio and prices", async () => {
    mocks.single.mockResolvedValue({
      data: { id: "application-a", status: "approved" },
      error: null,
    });
    const edited = {
      ...input,
      business_name: "New Glow Studio",
      bio: "Updated studio bio.",
      services: [{ name: "Nails", starting_price: 50 }],
    };
    const saved = await saveOwnApplication(owner, edited, "application-a");
    expect(mocks.update).toHaveBeenCalledWith(edited);
    expect(mocks.update.mock.calls[0]?.[0]).not.toHaveProperty("status");
    expect(saved.status).toBe("approved");
  });
  it("requires a price above zero", () => {
    for (const starting_price of [0, -1])
      expect(
        applicationSchema.safeParse({ ...input, services: [{ name: "Nails", starting_price }] })
          .success,
      ).toBe(false);
    expect(
      applicationSchema.safeParse({ ...input, services: [{ name: "Nails", starting_price: 0.01 }] })
        .success,
    ).toBe(true);
  });
  it("edits only the owner's specific application without changing status or identity", async () => {
    await saveOwnApplication(
      owner,
      { ...input, status: "approved", user_id: "other-owner" },
      "application-a",
    );
    expect(mocks.eq).toHaveBeenCalledWith("user_id", owner);
    expect(mocks.eq).toHaveBeenCalledWith("id", "application-a");
    expect(mocks.update).toHaveBeenCalledWith(input);
  });
  it("supports brand, salon and freelancer applications", () => {
    for (const business_type of ["brand", "salon", "freelancer"])
      expect(applicationSchema.safeParse({ ...input, business_type }).success).toBe(true);
    expect(applicationSchema.safeParse({ ...input, business_type: "admin" }).success).toBe(false);
  });
  it("requires the business, location, bio, contact email, and priced services", () => {
    for (const key of ["business_name", "city", "zip", "bio", "email"])
      expect(applicationSchema.safeParse({ ...input, [key]: "" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...input, services: [] }).success).toBe(false);
    expect(
      applicationSchema.safeParse({ ...input, services: [{ name: "Nails", starting_price: -1 }] })
        .success,
    ).toBe(false);
    expect(applicationSchema.safeParse({ ...input, website: "javascript:alert(1)" }).success).toBe(
      false,
    );
  });
});
