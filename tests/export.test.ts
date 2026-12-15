import { afterEach, describe, expect, it, vi } from "vitest";
import { canShareFiles, copyImage, fileName, isInAppBrowser } from "@/lib/export";

const UA = {
  zalo: "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36 Zalo/24.1",
  fbIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 [FBAN/FBIOS;FBAV/440.0]",
  messenger: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/121.0 Mobile Safari/537.36 Messenger/444.0",
  chromeAndroid: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0 Mobile Safari/537.36",
  safariIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
};

const blob = () => Promise.resolve(new Blob(["x"], { type: "image/png" }));

afterEach(() => vi.unstubAllGlobals());

describe("export helpers", () => {
  it("names the file after the template", () => {
    expect(fileName("two-buttons")).toBe("meme-two-buttons.png");
  });

  it("recognises in-app browsers that block copy and download", () => {
    expect(isInAppBrowser(UA.zalo)).toBe(true);
    expect(isInAppBrowser(UA.fbIos)).toBe(true);
    expect(isInAppBrowser(UA.messenger)).toBe(true);
    expect(isInAppBrowser(UA.chromeAndroid)).toBe(false);
    expect(isInAppBrowser(UA.safariIos)).toBe(false);
  });

  it("only offers sharing when the browser can share files", () => {
    const file = new File(["x"], "meme.png", { type: "image/png" });
    expect(canShareFiles({}, file)).toBe(false);
    expect(canShareFiles({ canShare: () => true }, file)).toBe(true);
  });

  it("reports false instead of throwing when the clipboard refuses", async () => {
    vi.stubGlobal("ClipboardItem", class { constructor(public items: unknown) {} });
    const clipboard = { write: () => Promise.reject(new Error("denied")) };
    await expect(copyImage(blob(), clipboard)).resolves.toBe(false);
  });

  it("reports false when there is no clipboard or ClipboardItem", async () => {
    await expect(copyImage(blob(), undefined)).resolves.toBe(false);
    await expect(copyImage(blob(), { write: async () => {} })).resolves.toBe(false);
  });

  it("writes a PNG item when the clipboard accepts it", async () => {
    vi.stubGlobal("ClipboardItem", class { constructor(public items: Record<string, unknown>) {} });
    const write = vi.fn(async () => {});
    await expect(copyImage(blob(), { write })).resolves.toBe(true);
    const [items] = write.mock.calls[0] as unknown as [{ items: Record<string, unknown> }[]];
    expect(Object.keys(items[0].items)).toEqual(["image/png"]);
  });
});
