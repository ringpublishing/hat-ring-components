"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestStorySharing_popup = TestStorySharing_popup;
exports.TestStorySharing_nativeShare = TestStorySharing_nativeShare;
async function TestStorySharing_popup({ page, playwrightTest, widgetSelector = '.StorySharing', expectedPlatforms, narrowViewportWidth = 375 }) {
    const { expect } = playwrightTest;
    const widget = page.locator(widgetSelector).first();
    const toggle = widget.locator('.storySharingToggle');
    const popup = widget.locator('.storySharingPopup');
    const platformButtons = widget.locator('.storySharingPlatform');
    const shareUrl = await page.locator('link[rel="canonical"]').getAttribute('href') || page.url();
    await playwrightTest.test.step('widget should be ready with a named toggle', async () => {
        await expect(widget, 'Widget should be visible').toBeVisible();
        await expect(widget, 'Widget script should have run').toHaveClass(/storySharingReady/);
        await expect(widget, 'Widget should be in popup mode (not native share)').not.toHaveClass(/storySharingNative/);
        await expect(toggle, 'Toggle should have an accessible name').toHaveAccessibleName(/\S/);
    });
    await playwrightTest.test.step('toggle should open the popup with named share buttons', async () => {
        await toggle.click();
        await expect(popup, 'Popup should be open').toBeVisible();
        const platforms = await platformButtons.evaluateAll(buttons => buttons.map(button => button.dataset.platform));
        expect(platforms.length, 'Popup should have share buttons').toBeGreaterThan(0);
        if (expectedPlatforms) {
            expect(platforms, 'Share buttons should be the expected ones, in order').toEqual(expectedPlatforms);
        }
        for (const button of await platformButtons.all()) {
            await expect(button, 'Share button should have an accessible name').toHaveAccessibleName(/\S/);
        }
    });
    await playwrightTest.test.step('popup should stay inside a narrow viewport', async () => {
        const viewport = page.viewportSize();
        await page.setViewportSize({ width: narrowViewportWidth, height: (viewport === null || viewport === void 0 ? void 0 : viewport.height) || 800 });
        await toggle.click();
        await toggle.click();
        const box = await popup.boundingBox();
        expect(box === null || box === void 0 ? void 0 : box.x, 'Popup should not start left of the viewport').toBeGreaterThanOrEqual(0);
        expect(((box === null || box === void 0 ? void 0 : box.x) || 0) + ((box === null || box === void 0 ? void 0 : box.width) || 0), 'Popup should not end right of the viewport').toBeLessThanOrEqual(narrowViewportWidth);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, 'Page should not scroll horizontally').toBeLessThanOrEqual(0);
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
        await page.evaluate(() => window.open = ((url) => {
            window.storySharingOpenedUrl = url;
            return null;
        }));
        const [template, shareText, title] = await Promise.all([
            webButton.getAttribute('data-share-url'),
            widget.getAttribute('data-share-text'),
            page.title(),
        ]);
        const values = { url: shareUrl, title, text: shareText || '' };
        const expectedUrl = template.replace(/\{(url|title|text)\}/g, (match, key) => encodeURIComponent(values[key]));
        await toggle.click();
        await webButton.click();
        expect(await page.evaluate(() => window.storySharingOpenedUrl), 'Opened share address').toBe(expectedUrl);
        await expect(popup, 'Popup should close after sharing').toBeHidden();
    });
    await playwrightTest.test.step('copy link should copy the shared URL and show the toast', async (step) => {
        const copyButton = widget.locator('.storySharingPlatform[data-platform="copyLink"]');
        step.skip(!await copyButton.count(), 'No copy link button');
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
        await toggle.click();
        await copyButton.click();
        await expect(widget.locator('.storySharingToast'), 'Toast should show a message').not.toBeEmpty();
        expect(await page.evaluate(() => navigator.clipboard.readText()), 'Clipboard should hold the shared URL').toBe(shareUrl);
        await expect(popup, 'Popup should close after copying').toBeHidden();
    });
}
async function TestStorySharing_nativeShare({ page, playwrightTest, widgetSelector = '.StorySharing' }) {
    const { expect } = playwrightTest;
    const widget = page.locator(widgetSelector).first();
    await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', {
            value: (data) => {
                window.storySharingSharedData = data;
                return Promise.resolve();
            },
        });
    });
    await page.reload();
    await playwrightTest.test.step('widget should use the native share sheet', async () => {
        await expect(widget, 'Widget should be in native mode').toHaveClass(/storySharingNative/);
        await expect(widget.locator('.storySharingLabel'), 'Label should be hidden').toBeHidden();
        await expect(widget.locator('.storySharingToggle'), 'Toggle should keep its accessible name').toHaveAccessibleName(/\S/);
    });
    await playwrightTest.test.step('toggle should share the canonical URL', async () => {
        const shareUrl = await page.locator('link[rel="canonical"]').getAttribute('href') || page.url();
        await widget.locator('.storySharingToggle').click();
        const sharedData = await page.evaluate(() => window.storySharingSharedData);
        expect(sharedData === null || sharedData === void 0 ? void 0 : sharedData.url, 'Shared URL').toBe(shareUrl);
        expect(sharedData === null || sharedData === void 0 ? void 0 : sharedData.text, 'Shared text').toBe(await widget.getAttribute('data-share-text'));
    });
}
//# sourceMappingURL=storySharing.test.js.map