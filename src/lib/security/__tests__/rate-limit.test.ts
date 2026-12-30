import { rateLimit } from "../rate-limit";

describe("rateLimit", () => {
  it("allows requests under the limit", () => {
    const key = `test-${Date.now()}`;
    expect(rateLimit(key, 3, 60000).ok).toBe(true);
    expect(rateLimit(key, 3, 60000).ok).toBe(true);
    expect(rateLimit(key, 3, 60000).ok).toBe(true);
  });

  it("blocks after limit is reached", () => {
    const key = `block-${Date.now()}`;
    rateLimit(key, 2, 60000);
    rateLimit(key, 2, 60000);
    expect(rateLimit(key, 2, 60000).ok).toBe(false);
  });

  it("reports remaining correctly", () => {
    const key = `remaining-${Date.now()}`;
    expect(rateLimit(key, 5, 60000).remaining).toBe(4);
    expect(rateLimit(key, 5, 60000).remaining).toBe(3);
  });
});
