import { businessTypes, type BusinessType } from "@/data/applications";

const key = "glowmo-application-return";

export function rememberApplicationReturn(type: BusinessType) {
  window.sessionStorage.setItem(key, type);
}

export function clearApplicationReturn() {
  window.sessionStorage.removeItem(key);
}

export function consumeApplicationReturn(): BusinessType | null {
  const value = window.sessionStorage.getItem(key);
  clearApplicationReturn();
  return businessTypes.find((type) => type === value) ?? null;
}
