import {PlaywrightTest} from "../types";
import {Locator} from "playwright";
import type {Page} from "playwright/test";

export async function TestPerformance_imagesLoadingStrategy({page, playwrightTest, imageSrcToSkip = []} : {page: Page, playwrightTest: PlaywrightTest, imageSrcToSkip?: string[]}) {
    const { expect } = playwrightTest;

    await playwrightTest.test.step('images should have lazy-loading or preload', async () => {
        const images = await page.locator('img:visible').all();

        let lazyLoadedCount = 0;
        let preloadCount = 0;
        let skippedCount = 0;
        const imagesWithoutStrategy: string[] = [];

        for (const img of images) {
            const src = await img.getAttribute('src');
            if (src && imageSrcToSkip.some(skipSrc => src.includes(skipSrc))) {
                skippedCount++;
                continue;
            }

            const loading = await img.getAttribute('loading');
            if (loading === 'lazy') {
                lazyLoadedCount++;
            } else if (loading === 'eager') {
                const isPreloaded = await page.locator(`link[rel="preload"][as="image"][imagesrcset="${src}"]`).count();
                if (isPreloaded) {
                    preloadCount++;
                } else {
                    imagesWithoutStrategy.push(`img with src="${src || 'no src'}" has loading="eager" but no preload`);
                }
            } else {
                imagesWithoutStrategy.push(`img with src="${src || 'no src'}" has loading="${loading}"`);
            }
        }

        const expectedCount = images.length - skippedCount;
        expect(lazyLoadedCount + preloadCount, `Found ${images.length} images (${skippedCount} skipped), but only ${lazyLoadedCount + preloadCount} have proper loading strategy.\nImages without proper strategy:\n${imagesWithoutStrategy.join('\n')}`).toBe(expectedCount);
    });
}

export async function TestPerformance_visibleIframesLazyLoading({page, playwrightTest, iframeSrcToSkip = []} : {page: Page, playwrightTest: PlaywrightTest, iframeSrcToSkip?: string[]}) {
    const { expect } = playwrightTest;

    await playwrightTest.test.step('visible iframes should have lazy-loading', async () => {
        await page.waitForLoadState("load");
        await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
        });

        const iframes = await page.locator('iframe:visible').all();
        const filteredIframes: Locator[] = [];

        for (const ifr of iframes) {
            const box = await ifr.boundingBox();
            if (box && box.height >= 30) {
                filteredIframes.push(ifr);
            }
        }

        let lazyLoadedCount = 0;
        let skippedCount = 0;
        const iframesWithoutLazy: string[] = [];

        for (const ifr of filteredIframes) {
            const src = await ifr.getAttribute('src');
            if (!src) {
                skippedCount++;
                continue;
            }
            if (iframeSrcToSkip.some(skipSrc => src.includes(skipSrc))) {
                skippedCount++;
                continue;
            }

            const loading = await ifr.getAttribute('loading');
            if (loading === 'lazy') {
                lazyLoadedCount++;
            } else {
                iframesWithoutLazy.push(`iframe with src="${src}" has loading="${loading}"`);
            }
        }

        const expectedCount = filteredIframes.length - skippedCount;
        expect(lazyLoadedCount, `Found ${filteredIframes.length} visible iframes (${skippedCount} skipped), but only ${lazyLoadedCount} have lazy loading.\nIframes without lazy loading:\n${iframesWithoutLazy.join('\n')}`).toBe(expectedCount);
    });
}

/**
 * Every `<img>` in the HTML the server sends has at most one `src` and one `srcset` attribute.
 * Browsers use the first of two equal attributes; hat-ring-components 5.0.0 rendered the untransformed original first
 * (RingImageHtml), so list images loaded the full-size original. Reads the raw response: the DOM keeps only the first
 * attribute, so the problem cannot be seen through locators.
 */
export async function TestPerformance_imagesSingleSrc({page, playwrightTest}: {page: Page, playwrightTest: PlaywrightTest}) {
    const {expect} = playwrightTest;

    await playwrightTest.test.step('images should have one src attribute', async () => {
        const response = await page.request.get(page.url());
        const html = await response.text();
        const duplicated = [...html.matchAll(/<img\b[^>]*>/gi)]
            .map(match => match[0])
            .filter(tag => (tag.match(/\ssrc\s*=/gi) || []).length > 1 || (tag.match(/\ssrcset\s*=/gi) || []).length > 1);

        expect(duplicated.length, `${duplicated.length} img tags with more than one src/srcset attribute (the browser uses the first one):\n${duplicated.slice(0, 10).map(tag => tag.slice(0, 300)).join('\n')}`).toBe(0);
    });
}

/**
 * Images rendered by hat with an Accelerator Images transform (`img.RingImage[transform]`, not `none`) must arrive
 * scaled to the box they are shown in. An image whose natural size is more than `maxOversizeFactor` times its box in
 * both dimensions (box = the larger of the rendered size and the width/height attributes, times devicePixelRatio)
 * is an untransformed original – e.g. a 628x120 original for a 157x30 logo. Lazy images are switched to
 * `loading="eager"` for the measurement (no scrolling, which a consent dialog can block) and switched back afterwards;
 * images that have not loaded within 20 s, SVGs and data URIs are not checked.
 */
export async function TestPerformance_imagesScaled({page, playwrightTest, imageSrcToSkip = [], maxOversizeFactor = 2, selector = 'img.RingImage[transform]:not([transform="none"])'}: {page: Page, playwrightTest: PlaywrightTest, imageSrcToSkip?: string[], maxOversizeFactor?: number, selector?: string}) {
    const {expect} = playwrightTest;

    await playwrightTest.test.step('images should be delivered scaled to their displayed size', async () => {
        await page.waitForLoadState('load');
        await page.$$eval(selector, (imgs) => imgs.forEach(img => {
            if (img.getAttribute('loading') === 'lazy') {
                img.setAttribute('data-hat-test-lazy', '');
                img.setAttribute('loading', 'eager');
            }
        }));
        await page.waitForFunction((imgSelector) => Array.from(document.querySelectorAll<HTMLImageElement>(imgSelector))
            .every(img => img.complete), selector, {timeout: 20000}).catch(() => undefined);

        const images = await page.$$eval(selector, (imgs) => imgs.map(element => {
            const img = element as HTMLImageElement;
            const rect = img.getBoundingClientRect();
            return {
                src: img.currentSrc || img.src,
                complete: img.complete,
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
                boxWidth: Math.max(rect.width, Number(img.getAttribute('width')) || 0) * (window.devicePixelRatio || 1),
                boxHeight: Math.max(rect.height, Number(img.getAttribute('height')) || 0) * (window.devicePixelRatio || 1),
            };
        }));
        await page.$$eval('img[data-hat-test-lazy]', (imgs) => imgs.forEach(img => {
            img.setAttribute('loading', 'lazy');
            img.removeAttribute('data-hat-test-lazy');
        }));

        const checked = images.filter(img => img.complete && img.naturalWidth > 0 && img.boxWidth > 0 && img.boxHeight > 0
            && !/\.svg(\?|#|$)/i.test(img.src) && !img.src.startsWith('data:')
            && !imageSrcToSkip.some(skipSrc => img.src.includes(skipSrc)));
        const oversized = checked.filter(img => img.naturalWidth > maxOversizeFactor * img.boxWidth
            && img.naturalHeight > maxOversizeFactor * img.boxHeight);

        expect(oversized.length, `${oversized.length} of ${checked.length} loaded images are more than ${maxOversizeFactor}x larger than their box (not scaled by Accelerator Images):\n${oversized.slice(0, 10).map(img => `${img.naturalWidth}x${img.naturalHeight} shown in ${Math.round(img.boxWidth)}x${Math.round(img.boxHeight)}: ${img.src}`).join('\n')}`).toBe(0);
    });
}
