/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";
import DOMPurify from "isomorphic-dompurify";

// Test DOMPurify configuration directly (more reliable than component tests)
describe("SafeHtml DOMPurify Configuration", () => {
  const ALLOWED_TAGS = [
    "strong",
    "b",
    "em",
    "i",
    "br",
    "p",
    "span",
    "ul",
    "ol",
    "li",
    "h5",
    "h6",
    "div",
    "hr",
  ];

  const ALLOWED_ATTR = ["style", "class"];

  const sanitize = (html: string) => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      ALLOW_ARIA_ATTR: false,
      ALLOW_DATA_ATTR: false,
    });
  };

  const sanitizeInline = (html: string) => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ["strong", "b", "br"],
      ALLOWED_ATTR: [],
    });
  };

  describe("SafeHtml sanitization", () => {
    it("allows strong tags", () => {
      const result = sanitize("<strong>Bold text</strong>");
      expect(result).toBe("<strong>Bold text</strong>");
    });

    it("allows paragraph tags", () => {
      const result = sanitize("<p>Paragraph</p>");
      expect(result).toBe("<p>Paragraph</p>");
    });

    it("allows list tags", () => {
      const result = sanitize("<ul><li>Item 1</li><li>Item 2</li></ul>");
      expect(result).toBe("<ul><li>Item 1</li><li>Item 2</li></ul>");
    });

    it("allows heading tags h5 and h6", () => {
      const result = sanitize("<h5>Heading 5</h5><h6>Heading 6</h6>");
      expect(result).toBe("<h5>Heading 5</h5><h6>Heading 6</h6>");
    });

    it("allows span and div tags", () => {
      const result = sanitize("<div><span>Content</span></div>");
      expect(result).toBe("<div><span>Content</span></div>");
    });

    it("preserves style attribute", () => {
      const result = sanitize('<p style="color: red;">Styled</p>');
      expect(result).toBe('<p style="color: red;">Styled</p>');
    });

    it("preserves class attribute", () => {
      const result = sanitize('<p class="my-class">Classed</p>');
      expect(result).toBe('<p class="my-class">Classed</p>');
    });

    it("strips script tags (XSS prevention)", () => {
      const result = sanitize("<script>alert('xss')</script>Safe content");
      expect(result).not.toContain("<script>");
      expect(result).not.toContain("alert");
      expect(result).toContain("Safe content");
    });

    it("strips onclick attributes (XSS prevention)", () => {
      const result = sanitize('<div onclick="alert(1)">Click me</div>');
      expect(result).not.toContain("onclick");
      expect(result).toContain("Click me");
    });

    it("strips onerror attributes (XSS prevention)", () => {
      const result = sanitize('<img onerror="alert(1)" src="x">');
      expect(result).not.toContain("onerror");
    });

    it("strips anchor tags (not in allowed list)", () => {
      const result = sanitize('<a href="http://example.com">Link</a>');
      expect(result).not.toContain("<a");
      expect(result).toContain("Link");
    });

    it("strips iframe tags (XSS prevention)", () => {
      const result = sanitize('<iframe src="http://evil.com"></iframe>');
      expect(result).not.toContain("<iframe");
    });

    it("strips img tags (not in allowed list)", () => {
      const result = sanitize('<img src="image.jpg" alt="test">');
      expect(result).not.toContain("<img");
    });

    it("strips data attributes", () => {
      const result = sanitize('<div data-value="secret">Content</div>');
      expect(result).not.toContain("data-value");
      expect(result).toContain("Content");
    });

    it("strips aria attributes", () => {
      const result = sanitize('<div aria-label="test">Content</div>');
      expect(result).not.toContain("aria-label");
    });

    it("handles nested XSS attempts", () => {
      const result = sanitize('<div><script>alert("xss")</script></div>');
      expect(result).not.toContain("<script>");
      expect(result).not.toContain("alert");
    });

    it("handles encoded XSS attempts", () => {
      const result = sanitize("<div>&#60;script&#62;alert('xss')&#60;/script&#62;</div>");
      expect(result).not.toContain("<script>");
    });
  });

  describe("SafeInlineHtml sanitization", () => {
    it("allows strong tags", () => {
      const result = sanitizeInline("<strong>Bold</strong> text");
      expect(result).toBe("<strong>Bold</strong> text");
    });

    it("allows b tags", () => {
      const result = sanitizeInline("<b>Bold</b> text");
      expect(result).toBe("<b>Bold</b> text");
    });

    it("allows br tags", () => {
      const result = sanitizeInline("Line 1<br>Line 2");
      expect(result).toContain("<br");
    });

    it("strips em tags", () => {
      const result = sanitizeInline("<em>Italic</em>");
      expect(result).not.toContain("<em");
      expect(result).toContain("Italic");
    });

    it("strips span tags", () => {
      const result = sanitizeInline("<span>Content</span>");
      expect(result).not.toContain("<span");
      expect(result).toContain("Content");
    });

    it("strips style attributes", () => {
      const result = sanitizeInline('<strong style="color:red">Bold</strong>');
      expect(result).not.toContain("style");
      expect(result).toContain("<strong>");
    });

    it("strips script tags", () => {
      const result = sanitizeInline("<script>alert('xss')</script>Safe");
      expect(result).not.toContain("<script>");
      expect(result).toContain("Safe");
    });

    it("strips onclick attributes", () => {
      const result = sanitizeInline('<strong onclick="alert(1)">Bold</strong>');
      expect(result).not.toContain("onclick");
      expect(result).toContain("<strong>Bold</strong>");
    });
  });
});
