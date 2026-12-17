# Testing

[← Back to index](./README.md)

The library ships reusable [Playwright](https://playwright.dev/) test functions so every project
gets the same baseline coverage for SEO, social metadata, performance and interactive behaviour.
A project supplies the URLs and the expected values.

Playwright itself is a peer dependency — the consuming project installs it.

---

## 1. Importing the suites

The suites are published as compiled output:

```ts
import * as playwrightTest from "@playwright/test";
import { test } from "@playwright/test";
import * as hatTests from "hat-ring-components/testDist/tests";
import * as hatTestsHelper from "hat-ring-components/testDist/helpers/TestsHelper";
```

---

## 2. Available suites

### SEO

| Function | Checks |
|---|---|
| `TestSeo_pageTitle` | `<title>` is present and matches the expected value |
| `TestSeo_pageDescription` | Meta description |
| `TestSeo_pageRobots` | Robots meta tag |
| `TestSeo_canonical` | Canonical URL |
| `TestSeo_htmlLangAttribute` | `lang` attribute on `<html>` |
| `TestSeo_schemaOrg` | JSON-LD structured data; `compareMode` is `exact` or `contains` |
| `TestSeo_imageAlts` | Every image has an `alt` attribute; `imageSrcToSkip` excludes third-party assets |
| `TestSeo_paginationLinks` | `rel="prev"` and `rel="next"` |

### Social media

| Function | Checks |
|---|---|
| `TestSocialMedia_openGraphAndTwitterCards` | `og:title`, `og:description`, `og:image` (plus `image:url`, `image:secure_url`, `image:type`, `image:width`, `image:height`), `og:url`, `og:type`, `og:site_name`, `og:locale`, and the Twitter card, title and description tags |

### Performance

| Function | Checks |
|---|---|
| `TestPerformance_imagesLoadingStrategy` | Every image is either lazy-loaded or explicitly preloaded |
| `TestPerformance_visibleIframesLazyLoading` | Visible iframes are lazy-loaded |
| `TestPerformance_imagesSingleSrc` | Every `<img>` in the raw HTML has at most one `src` and one `srcset` (5.0.0 rendered the untransformed original first) |
| `TestPerformance_imagesScaled` | Loaded `img.RingImage` with an Accelerator Images transform is at most `maxOversizeFactor` (2) times its box in both dimensions – catches untransformed originals |

### HTML and resources

For framework and runtime upgrades: they check what a migration breaks without changing what the page shows.

| Function | Checks |
|---|---|
| `TestHtml_rawIntegrity` | In the raw HTML: no tag with an attribute twice, no `id` twice (`idsToSkip`, `checkDuplicateIds`), canonical and `og:url` on the tested host, no URLs of internal hosts (localhost, `*.svc.cluster.local`) on a public page, every JSON-LD block parses |
| `TestHtml_headResources` | At least `minFontPreloads` `<link rel="preload" as="font">` (React 7 stripped them from HtmlInsert), and every font preload, stylesheet and script of the site answers 200 with a body |
| `TestHtml_textWithoutLeadingWhitespace` | Headings (`selector`, default h1–h3) do not start with whitespace – Astro 7 `compressHTML: true` turns line breaks between tags into spaces that end up in `textContent` |

### Behaviour

| Function | Checks |
|---|---|
| `TestList_infiniteScrollPagination` | Items exist before pagination, the button is visible, clicking it loads more items, and the new items have titles, images and working links, with no duplicates |
| `TestLightbox_openCloseViaPswp` | Gallery lightbox opens on a slide click, shows an image and a close button, and closes again; skipped automatically when the lightbox library is unreachable |
| `TestStorySharing_mockShareSheet` | Not a test: sets the Story Sharing mode before the page is opened (`page.addInitScript`; the widget picks its mode on load, and a reload would bring back consent banners). `available: false` removes `navigator.share` (popup without the More button), `available: true` stubs it and records the shared data |
| `TestStorySharing_popup` | Story Sharing in popup mode, page opened after `TestStorySharing_mockShareSheet({page, available: false})`: the widget is ready and its button has a name; the popup opens with named share buttons (optionally `expectedPlatforms`, in order) and no More button (no system share sheet); at 375 px (`narrowViewportWidth`) the popup stays inside the viewport, after the resize and when opened again, and the open popup does not make the page scroll horizontally (overflow from other elements is measured first and allowed); Escape closes it and returns the focus; a web share button opens its address with no placeholders left and the encoded canonical URL; copy link puts the canonical URL in the clipboard and shows the toast (`expectedCopiedText`, else any text), skipped outside Chromium and on hosts without HTTPS |
| `TestStorySharing_moreButton` | Story Sharing More button, in a context without touch, page opened after `TestStorySharing_mockShareSheet({page, available: true})`: the popup ends with the named More button (`expectedName`, else any name), which shares the canonical URL and text and closes the popup |
| `TestStorySharing_nativeShare` | Story Sharing on phones and tablets (`touchSystemShare` on): run it in a context with `hasTouch` and `isMobile`, page opened after `TestStorySharing_mockShareSheet({page, available: true})`: checks the native mode (label hidden, button named) and the shared canonical URL and text |

All accept selector overrides so they work against project-specific markup.

---

## 3. Test helpers

| Helper | Purpose |
|---|---|
| `TestsHelper_getUrl({ url, withoutPort })` | Normalises a URL for comparison against rendered values |
| `TestsHelper_getMetaContent` | Reads a meta tag |
| `TestsHelper_getStructuredData` | Parses JSON-LD from the page |
| `TestsHelper_elementExists` | Asserts an element is present |
| `TestsHelper_elementNotEmpty` | Asserts an element has content |
| `TestsHelper_elementContainsText` | Asserts text content |
| `TestsHelper_setupPageRoutes` | Request interception — block or stub third-party traffic |
| `TestsHelper_attachDOMAtFailedTests({ playwrightTest })` | Attaches the rendered DOM to failed test reports |
| `TestsHelper_installPageGuards({ playwrightTest, ownHosts, ignore })` | Fails every test of the file in which the page had a JavaScript error, a console error of the site's own scripts, an HTTP error (>= 400) or a failed request of the site's hosts – also when all steps passed. Third parties and aborted requests are not counted; `ignore` takes regular expressions for expected errors |

---

## 4. A project spec

```ts
import * as playwrightTest from "@playwright/test";
import { test } from "@playwright/test";
import * as hatTests from "hat-ring-components/testDist/tests";
import * as hatTestsHelper from "hat-ring-components/testDist/helpers/TestsHelper";

hatTestsHelper.TestsHelper_attachDOMAtFailedTests({ playwrightTest });
hatTestsHelper.TestsHelper_installPageGuards({ playwrightTest });

test("article detail", async ({ page }) => {
    const url = "https://example.test/section/article-slug";
    await page.goto(url);
    const testedUrl = hatTestsHelper.TestsHelper_getUrl({ url, withoutPort: true });

    await hatTestsHelper.TestsHelper_elementNotEmpty({
        page, playwrightTest,
        description: "H1 should not be empty",
        selector: "h1",
    });

    await hatTests.TestSeo_pageTitle({ page, playwrightTest, expectedValue: "…" });
    await hatTests.TestSeo_pageRobots({ page, playwrightTest, expectedValue: "index, follow" });
    await hatTests.TestSeo_canonical({ page, playwrightTest, expectedValue: testedUrl });
    await hatTests.TestSeo_imageAlts({ page, playwrightTest, imageSrcToSkip: [] });
    await hatTests.TestPerformance_imagesLoadingStrategy({ page, playwrightTest, imageSrcToSkip: [] });
    await hatTests.TestSeo_schemaOrg({
        page, playwrightTest,
        compareMode: "contains",
        expectedValue: [{ "@context": "https://schema.org", "@type": "NewsArticle" }],
    });
});
```

Each function reports through `test.step`, so a failure points at the specific assertion rather than
the whole spec.

---

## 5. Suggested coverage

One spec per content type, each pinned to a stable URL:

| Spec | Suites to run |
|---|---|
| Homepage | SEO basics, social media, image alts, image and iframe loading |
| List / category | The above plus pagination links and infinite scroll |
| Article detail | The above plus `NewsArticle` structured data and the gallery lightbox |
| Author | The above plus `Person` structured data |
| Every spec | `TestsHelper_installPageGuards`, and on each content type `TestPerformance_imagesSingleSrc`, `TestPerformance_imagesScaled`, `TestHtml_rawIntegrity`, `TestHtml_headResources`, `TestHtml_textWithoutLeadingWhitespace` |

Run the specs locally against the **production build** (`astro build` + the server of the project) before a framework or runtime upgrade goes out, not only against `astro dev`: whitespace handling, CSS minification, the adapter mode and React server rendering differ only in the build.

Because the assertions live in the library, upgrading it can surface new checks — this is intended:
the suites encode the platform's current SEO and performance expectations.

---

[← API reference](./api-reference.md) · [Back to index](./README.md)
