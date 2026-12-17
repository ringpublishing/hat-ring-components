"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestStorySharing_mockShareSheet = TestStorySharing_mockShareSheet;
exports.TestStorySharing_popup = TestStorySharing_popup;
exports.TestStorySharing_nativeShare = TestStorySharing_nativeShare;
exports.TestStorySharing_moreButton = TestStorySharing_moreButton;
function getSharedUrl(page) {
    return page.evaluate(() => { var _a; return ((_a = document.querySelector('link[rel="canonical"]')) === null || _a === void 0 ? void 0 : _a.href) || location.href; });
}
async function TestStorySharing_mockShareSheet({ page, available }) {
    await page.addInitScript((available) => {
        if (available) {
            Object.defineProperty(navigator, 'share', {
                value: (data) => {
                    window.storySharingSharedData = data;
                    return Promise.resolve();
                },
            });
        }
        else {
            delete Navigator.prototype.share;
        }
    }, available);
}
async function TestStorySharing_popup({ page, playwrightTest, widgetSelector = '.StorySharing', expectedPlatforms, expectedCopiedText, narrowViewportWidth = 375 }) {
    const { expect } = playwrightTest;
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
        const platforms = await platformButtons.evaluateAll(buttons => buttons.map(button => button.dataset.platform));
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
        const expectInsideViewport = async (when) => {
            const box = await popup.boundingBox();
            expect(box === null || box === void 0 ? void 0 : box.x, `Popup should not start left of the viewport (${when})`).toBeGreaterThanOrEqual(0);
            expect(((box === null || box === void 0 ? void 0 : box.x) || 0) + ((box === null || box === void 0 ? void 0 : box.width) || 0), `Popup should not end right of the viewport (${when})`).toBeLessThanOrEqual(narrowViewportWidth);
            openOverflow = Math.max(openOverflow, await getPageOverflow());
        };
        await page.setViewportSize({ width: narrowViewportWidth, height: (viewport === null || viewport === void 0 ? void 0 : viewport.height) || 800 });
        await expect(() => expectInsideViewport('placed again on resize')).toPass();
        await toggle.click();
        const closedOverflow = await getPageOverflow();
        await toggle.click();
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
        await page.evaluate(() => window.open = ((url) => {
            window.storySharingOpenedUrl = url;
            return null;
        }));
        const template = await webButton.getAttribute('data-share-url') || '';
        await toggle.click();
        await webButton.click();
        const openedUrl = await page.evaluate(() => window.storySharingOpenedUrl);
        expect(openedUrl, 'Opened share address should have no placeholders left').not.toMatch(/\{(url|title|text)\}/);
        if (template.includes('{url}')) {
            expect(openedUrl, 'Opened share address should hold the encoded shared URL').toContain(encodeURIComponent(shareUrl));
        }
        await expect(popup, 'Popup should close after sharing').toBeHidden();
    });
    await playwrightTest.test.step('copy link should copy the shared URL and show the toast', async (step) => {
        var _a;
        const copyButton = widget.locator('.storySharingPlatform[data-platform="copyLink"]');
        step.skip(!await copyButton.count(), 'No copy link button');
        step.skip(((_a = page.context().browser()) === null || _a === void 0 ? void 0 : _a.browserType().name()) !== 'chromium' || !await page.evaluate(() => isSecureContext), 'No clipboard access in this browser or on this host');
        await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
        await toggle.click();
        await copyButton.click();
        const toast = widget.locator('.storySharingToast');
        if (expectedCopiedText) {
            await expect(toast, 'Toast should show the copied message').toHaveText(expectedCopiedText);
        }
        else {
            await expect(toast, 'Toast should show a message').not.toBeEmpty();
        }
        expect(await page.evaluate(() => navigator.clipboard.readText()), 'Clipboard should hold the shared URL').toBe(shareUrl);
        await expect(popup, 'Popup should close after copying').toBeHidden();
    });
}
async function TestStorySharing_nativeShare({ page, playwrightTest, widgetSelector = '.StorySharing' }) {
    const { expect } = playwrightTest;
    const widget = page.locator(widgetSelector).first();
    await playwrightTest.test.step('widget should use the native share sheet', async () => {
        await expect(widget, 'Widget should be in native mode').toHaveClass(/storySharingNative/);
        await expect(widget.locator('.storySharingLabel'), 'Label should be hidden').toBeHidden();
        await expect(widget.locator('.storySharingToggle'), 'Toggle should keep its accessible name').toHaveAccessibleName(/\S/);
    });
    await playwrightTest.test.step('toggle should share the canonical URL', async () => {
        const shareUrl = await getSharedUrl(page);
        await widget.locator('.storySharingToggle').click();
        const sharedData = await page.evaluate(() => window.storySharingSharedData);
        expect(sharedData === null || sharedData === void 0 ? void 0 : sharedData.url, 'Shared URL').toBe(shareUrl);
        expect(sharedData === null || sharedData === void 0 ? void 0 : sharedData.text, 'Shared text').toBe(await widget.getAttribute('data-share-text'));
    });
}
async function TestStorySharing_moreButton({ page, playwrightTest, widgetSelector = '.StorySharing', expectedName }) {
    const { expect } = playwrightTest;
    const widget = page.locator(widgetSelector).first();
    const popup = widget.locator('.storySharingPopup');
    const moreButton = popup.locator('[data-platform="more"]');
    await playwrightTest.test.step('popup should end with the named More button', async () => {
        await expect(widget, 'Widget should be in popup mode').not.toHaveClass(/storySharingNative/);
        await widget.locator('.storySharingToggle').click();
        await expect(popup, 'Popup should be open').toBeVisible();
        await expect(popup.locator('[data-platform]').last(), 'More button should be the last button').toHaveAttribute('data-platform', 'more');
        await expect(moreButton, 'More button should have a name').toHaveAccessibleName(expectedName !== null && expectedName !== void 0 ? expectedName : /\S/);
    });
    await playwrightTest.test.step('More button should open the system share sheet with the canonical URL and close the popup', async () => {
        const shareUrl = await getSharedUrl(page);
        await moreButton.click();
        const sharedData = await page.evaluate(() => window.storySharingSharedData);
        expect(sharedData === null || sharedData === void 0 ? void 0 : sharedData.url, 'Shared URL').toBe(shareUrl);
        expect(sharedData === null || sharedData === void 0 ? void 0 : sharedData.text, 'Shared text').toBe(await widget.getAttribute('data-share-text'));
        await expect(popup, 'Popup should be closed').toBeHidden();
    });
}
//# sourceMappingURL=storySharing.test.js.map