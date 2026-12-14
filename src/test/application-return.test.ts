import { beforeEach, expect, it } from "vitest";
import {
  rememberApplicationReturn,
  consumeApplicationReturn,
  clearApplicationReturn,
} from "@/data/application-return";

beforeEach(() => sessionStorage.clear());

it("returns the chosen business type once after sign-in, including a page reload", () => {
  for (const type of ["brand", "salon", "freelancer"] as const) {
    rememberApplicationReturn(type);
    expect(consumeApplicationReturn()).toBe(type);
    expect(consumeApplicationReturn()).toBeNull();
  }
});

it("does not reopen a cancelled application sign-in", () => {
  rememberApplicationReturn("salon");
  clearApplicationReturn();
  expect(consumeApplicationReturn()).toBeNull();
});
