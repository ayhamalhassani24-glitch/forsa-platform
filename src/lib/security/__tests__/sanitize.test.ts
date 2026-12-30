import { sanitizeText, sanitizeEmail } from "../sanitize";

describe("sanitizeText", () => {
  it("strips script tags", () => {
    expect(sanitizeText('<script>alert("xss")</script>hello')).toBe("hello");
  });

  it("strips HTML tags", () => {
    expect(sanitizeText("<b>bold</b>")).toBe("bold");
  });

  it("strips javascript: protocol", () => {
    expect(sanitizeText("javascript:alert(1)")).toBe("alert(1)");
  });

  it("truncates to maxLength", () => {
    expect(sanitizeText("a".repeat(200), 100).length).toBe(100);
  });
});

describe("sanitizeEmail", () => {
  it("validates correct emails", () => {
    expect(sanitizeEmail("test@example.com")).toBe("test@example.com");
  });

  it("lowercases", () => {
    expect(sanitizeEmail("Test@EXAMPLE.com")).toBe("test@example.com");
  });

  it("rejects invalid emails", () => {
    expect(sanitizeEmail("notanemail")).toBeNull();
    expect(sanitizeEmail("@no.com")).toBeNull();
  });
});
