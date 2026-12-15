import {PlaywrightTest} from "../types.js";
import type {Page} from "playwright/test";

// The URL the widget shares, read the way the widget reads it (absolute, normalised)
function getSharedUrl(page: Page) {
    return page.evaluate(() => document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || location.href);
}

// Sets the mode of the StorySharing widget; call it before opening the page, the widget picks its mode when its script runs.
// available: navigator.share is stubbed and records the shared data (TestStorySharing_nativeShare, TestStorySharing_moreButton); not available: it is removed, so the popup has no More button (TestStorySharing_popup)
export async function TestStorySharing_mockShareSheet({page, available}: {page: Page, available: boolean}) {
    await page.addInitScript((available) => {
        if (available) {
            Object.defineProperty(navigator, 'share', {
                value: (data: ShareData) => {
                    (window as any).storySharingSharedData = data;
                    return Promise.resolve();
                },
            });
        } else {
            delete (Navigator.prototype as {share?: unknown}).share;
        }
    }, available);
}

// Popup mode of the StorySharing widget: open the page after TestStorySharing_mockShareSheet({page, available: false}). The canonical URL of the page is the shared URL.
export async function TestStorySharing_popup({page, playwrightTest, widgetSelector = '.StorySharing', expectedPlatforms, expectedCopiedText, narrowViewportWidth = 375}: {
    page: Page,
    playwrightTest: PlaywrightTest,
    widgetSelector?: string,
    expectedPlatforms?: string[],
    // Toast text after copying the link; without it the toast is only checked to be not empty
    expectedCopiedText?: string,
    narrowViewportWidth?: number,
}) {
    const {expect} = playwrightTest;
    const widget = page.locator(widgetSelector).first();
    const toggle = widget.locator('.storySharingToggle');
    const popup = widget.locator('.storySharingPopup');
    const platformButtons = widget.locator('.storySharingPlatform');
    const shareUrl = await getSharedUrl(page);

    await playwrightTest.test.step('widget should be ready with a named toggle', async () => {
        await expect(widget, 'Widget should be visible').toBeVisible();
        await expect(widget, 'Widget script should have run').toHaveClass(/storySharingReady/);
        await expect(widget, 'Widget should be in popup mode (not native share)').not.toHaveClass(/storySharingNative/);
        await expect(toggle, 'Toggle should have an accessible name').toHaveAccessibleName(/\S/);
    });

    await playwrightTest.test.step('toggle should open the popup with named share buttons', async () => {
        await toggle.click();
        await expect(popup, 'Popup should be open').toBeVisible();
        const platforms = await platformButtons.evaluateAll(buttons => buttons.map(button => (button as HTMLElement).dataset.platform));
        expect(platforms.length, 'Popup should have share buttons').toBeGreaterThan(0);
        expect(platforms, 'More button should be removed without the system share sheet').not.toContain('more');
        if (expectedPlatforms) {
            expect(platforms, 'Share buttons should be the expected ones, in order').toEqual(expectedPlatforms);
        }
        for (const button of await platformButtons.all()) {
            await expect(button, 'Share button should have an accessible name').toHaveAccessibleName(/\S/);
        }
    });

    await playwrightTest.test.step('popup should stay inside a narrow viewport', async () => {
        const viewport = page.viewportSize();
        const getPageOverflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        let openOverflow = 0;
        const expectInsideViewport = async (when: string) => {
            const box = await popup.boundingBox();
            expect(box?.x, `Popup should not start left of the viewport (${when})`).toBeGreaterThanOrEqual(0);
            expect((box?.x || 0) + (box?.width || 0), `Popup should not end right of the viewport (${when})`).toBeLessThanOrEqual(narrowViewportWidth);
            openOverflow = Math.max(openOverflow, await getPageOverflow());
        };
        await page.setViewportSize({width: narrowViewportWidth, height: viewport?.height || 800});
        // Retried: the widget places the popup on the resize event, after the new viewport size is set
        await expect(() => expectInsideViewport('placed again on resize')).toPass();
        await toggle.click(); // closes the popup
        // Other elements of the page may scroll it already; the popup must not add to that
        const closedOverflow = await getPageOverflow();
        await toggle.click(); // opens it again
        await expectInsideViewport('placed on open');
        expect(openOverflow, 'Open popup should not make the page scroll horizontally').toBeLessThanOrEqual(Math.max(closedOverflow, 0));
        if (viewport) {
            await page.setViewportSize(viewport);
        }
    });

    await playwrightTest.test.step('Escape should close the popup and return the focus to the toggle', async () => {
        await page.keyboard.press('Escape');
        await expect(popup, 'Popup should be closed').toBeHidden();
        await expect(toggle, 'Toggle should have the focus').toBeFocused();
    });

    await playwrightTest.test.step('share button with a web address should open it with the encoded values', async (step) => {
        const webButton = widget.locator('.storySharingPlatform[data-share-url^="http"]').first();
        step.skip(!await webButton.count(), 'No share button with a web address');
        // window.open is recorded instead of opening the share page of the platform
        await page.evaluate(() => window.open = ((url: string) => {
            (window as any).storySharingOpenedUrl = url;
            return null;
        }) as typeof window.open);
        const template = await webButton.getAttribute('data-share-url') || '';
        await toggle.click();
        await webButton.click();
        const openedUrl: string = await page.evaluate(() => (window as any).storySharingOpenedUrl);
        expect(openedUrl, 'Opened share address should have no placeholders left').not.toMatch(/\{(url|title|text)\}/);
        if (template.includes('{url}')) {
            expect(openedUrl, 'Opened share address should hold the encoded shared URL').toContain(encodeURIComponent(shareUrl));
        }
        await expect(popup, 'Popup should close after sharing').toBeHidden();
    });

    await playwrightTest.test.step('copy link should copy the shared URL and show the toast', async (step) => {
        const copyButton = widget.locator('.storySharingPlatform[data-platform="copyLink"]');
        step.skip(!await copyButton.count(), 'No copy link button');
        // Clipboard permissions exist only in Chromium, and the Clipboard API only on HTTPS and localhost (elsewhere the widget falls back to a prompt)
        step.skip(page.context().browser()?.browserType().name() !== 'chromium' || !await page.evaluate(() => isSecureContext), 'No clipboard access in this browser or on this host');
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
        await toggle.click();
        await copyButton.click();
        const toast = widget.locator('.storySharingToast');
        if (expectedCopiedText) {
            await expect(toast, 'Toast should show the copied message').toHaveText(expectedCopiedText);
        } else {
            await expect(toast, 'Toast should show a message').not.toBeEmpty();
        }
        expect(await page.evaluate(() => navigator.clipboard.readText()), 'Clipboard should hold the shared URL').toBe(shareUrl);
        await expect(popup, 'Popup should close after copying').toBeHidden();
    });
}

// Native mode of the StorySharing widget (touchSystemShare on): run it in a touch context (hasTouch, isMobile) and open the page after TestStorySharing_mockShareSheet({page, available: true})
export async function TestStorySharing_nativeShare({page, playwrightTest, widgetSelector = '.StorySharing'}: {
    page: Page,
    playwrightTest: PlaywrightTest,
    widgetSelector?: string,
}) {
    const {expect} = playwrightTest;
    const widget = page.locator(widgetSelector).first();

    await playwrightTest.test.step('widget should use the native share sheet', async () => {
        await expect(widget, 'Widget should be in native mode').toHaveClass(/storySharingNative/);
        await expect(widget.locator('.storySharingLabel'), 'Label should be hidden').toBeHidden();
        await expect(widget.locator('.storySharingToggle'), 'Toggle should keep its accessible name').toHaveAccessibleName(/\S/);
    });

    await playwrightTest.test.step('toggle should share the canonical URL', async () => {
        const shareUrl = await getSharedUrl(page);
        await widget.locator('.storySharingToggle').click();
        const sharedData = await page.evaluate(() => (window as any).storySharingSharedData);
        expect(sharedData?.url, 'Shared URL').toBe(shareUrl);
        expect(sharedData?.text, 'Shared text').toBe(await widget.getAttribute('data-share-text'));
    });
}

// More button of the StorySharing popup (moreButton on): run it in a context without touch and open the page after TestStorySharing_mockShareSheet({page, available: true})
export async function TestStorySharing_moreButton({page, playwrightTest, widgetSelector = '.StorySharing', expectedName}: {
    page: Page,
    playwrightTest: PlaywrightTest,
    widgetSelector?: string,
    // Name of the More button (texts.moreText or the translation of More); without it the name is only checked to be not empty
    expectedName?: string,
}) {
    const {expect} = playwrightTest;
    const widget = page.locator(widgetSelector).first();
    const popup = widget.locator('.storySharingPopup');
    const moreButton = popup.locator('[data-platform="more"]');

    await playwrightTest.test.step('popup should end with the named More button', async () => {
        await expect(widget, 'Widget should be in popup mode').not.toHaveClass(/storySharingNative/);
        await widget.locator('.storySharingToggle').click();
        await expect(popup, 'Popup should be open').toBeVisible();
        await expect(popup.locator('[data-platform]').last(), 'More button should be the last button').toHaveAttribute('data-platform', 'more');
        await expect(moreButton, 'More button should have a name').toHaveAccessibleName(expectedName ?? /\S/);
    });

    await playwrightTest.test.step('More button should open the system share sheet with the canonical URL and close the popup', async () => {
        const shareUrl = await getSharedUrl(page);
        await moreButton.click();
        const sharedData = await page.evaluate(() => (window as any).storySharingSharedData);
        expect(sharedData?.url, 'Shared URL').toBe(shareUrl);
        expect(sharedData?.text, 'Shared text').toBe(await widget.getAttribute('data-share-text'));
        await expect(popup, 'Popup should be closed').toBeHidden();
    });
}
