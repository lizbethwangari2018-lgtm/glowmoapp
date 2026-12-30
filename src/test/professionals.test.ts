import { beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  in: vi.fn(),
  order: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: m.from } }));
import { approvedApplicationToPro, readApprovedProfessionals } from "@/data/professionals";
import { filterPros, pros } from "@/data/catalog";
const application = {
  id: "real-pro",
  business_name: "Real Glow Studio",
  business_type: "salon",
  city: "Atlanta",
  zip: "30303",
  services: [{ name: "Gel manicure", starting_price: 35 }],
  bio: "Real salon bio.",
  email: "studio@example.com",
  phone: "",
  website: "",
  instagram: "",
};
beforeEach(() => {
  vi.resetAllMocks();
  const chain = { select: m.select, eq: m.eq, in: m.in, order: m.order };
  for (const fn of [m.from, m.select, m.eq, m.in]) fn.mockReturnValue(chain);
  m.order.mockResolvedValue({ data: [application], error: null });
});
describe("Approved professional listings", () => {
  it("fetches approved salons and freelancers only", async () => {
    const result = await readApprovedProfessionals();
    expect(m.eq).toHaveBeenCalledWith("status", "approved");
    expect(m.in).toHaveBeenCalledWith("business_type", ["salon", "freelancer"]);
    expect(result[0]?.isDemo).toBe(false);
  });
  it.each(["salon", "freelancer"])(
    "maps %s application details and actual prices",
    (business_type) => {
      const pro = approvedApplicationToPro({ ...application, business_type });
      expect(pro.name).toBe("Real Glow Studio");
      expect(pro.services).toEqual([{ name: "Gel manicure", price: 35 }]);
      expect(pro.contact?.email).toBe("studio@example.com");
      expect(pro.rating).toBeUndefined();
      expect(pro.image).toBeUndefined();
    },
  );
  it("does not turn brands into pro listings", () => {
    expect(() => approvedApplicationToPro({ ...application, business_type: "brand" })).toThrow();
  });
  it("filters real and demo professionals by city, service, and price", () => {
    const source = [approvedApplicationToPro(application), ...pros];
    expect(filterPros("All", "Real Glow", "30303", 35, source).map((pro) => pro.id)).toEqual([
      "real-pro",
    ]);
    expect(filterPros("All", "Real Glow", "30303", 34, source)).toEqual([]);
  });
});
