import { describe, expect, it } from "vitest";
import {
  categories,
  products,
  pros,
  filterProducts,
  filterPros,
  startingPrice,
  usd,
} from "@/data/catalog";

describe("Glowmo marketplace rules", () => {
  it("offers the five requested beauty categories", () => {
    expect(categories.map((category) => category.name)).toEqual([
      "Lashes",
      "Hair",
      "Nails",
      "Polish",
      "Spa",
    ]);
  });
  it("provides 24 sample products", () => {
    expect(products).toHaveLength(24);
  });
  it("provides 12 professionals across the four launch cities", () => {
    expect(pros).toHaveLength(12);
    expect([...new Set(pros.map((pro) => pro.city))]).toEqual([
      "Los Angeles, CA",
      "Houston, TX",
      "Atlanta, GA",
      "New York, NY",
    ]);
  });
  it("prices the requested beauty essentials in USD", () => {
    expect(products.find((product) => product.id === "almond-nails")?.price).toBe(14);
    expect(products.find((product) => product.id === "lash-kit")?.price).toBe(29);
    expect(products.find((product) => product.id === "gel-set")?.price).toBe(39);
    expect(products.find((product) => product.id === "silk-bonnet")?.price).toBe(18);
    expect(products.find((product) => product.id === "bath-soak")?.price).toBe(22);
    expect(usd(29)).toBe("$29");
  });
  it("filters products by category, search and maximum price", () => {
    expect(filterProducts("Nails", "almond", 20).map((product) => product.id)).toEqual([
      "almond-nails",
    ]);
    expect(filterProducts("Nails", "almond", 10)).toHaveLength(0);
    expect(filterProducts("Hair", "almond", 20)).toHaveLength(0);
  });
  it("matches professionals by service and city or ZIP", () => {
    expect(filterPros("Lashes", "classic lash", "90028", 180).map((pro) => pro.id)).toEqual([
      "brianna",
    ]);
    expect(filterPros("Lashes", "classic lash", "Houston", 180).map((pro) => pro.id)).toEqual([
      "houston-lashes",
    ]);
    expect(filterPros("Lashes", "classic lash", "Atlanta", 180)).toHaveLength(0);
  });
  it("keeps professional service prices within the requested $35 to $180 range", () => {
    const prices = pros.flatMap((pro) => pro.services.map((service) => service.price));
    expect(Math.min(...prices)).toBe(35);
    expect(Math.max(...prices)).toBe(180);
    const firstPro = pros[0];
    if (!firstPro) throw new Error("Sample pros missing");
    expect(startingPrice(firstPro)).toBe(45);
    expect(filterPros("All", "", "Los Angeles", 40).map((pro) => pro.id)).toEqual(["nia", "amara"]);
  });
});
