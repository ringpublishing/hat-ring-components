"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestsHelper_getMetaContent = TestsHelper_getMetaContent;
exports.TestsHelper_getStructuredData = TestsHelper_getStructuredData;
exports.TestsHelper_getUrl = TestsHelper_getUrl;
exports.TestsHelper_elementExists = TestsHelper_elementExists;
exports.TestsHelper_elementNotEmpty = TestsHelper_elementNotEmpty;
exports.TestsHelper_elementContainsText = TestsHelper_elementContainsText;
exports.TestsHelper_attachDOMAtFailedTests = TestsHelper_attachDOMAtFailedTests;
exports.TestsHelper_setupPageRoutes = TestsHelper_setupPageRoutes;
exports.TestsHelper_installPageGuards = TestsHelper_installPageGuards;
const LogHelper_1 = require("./LogHelper");
async function TestsHelper_getMetaContent(page, selector) {
    return await page.locator(selector).getAttribute('content');
}
async function TestsHelper_getStructuredData(page) {
    const scripts = await page.locator('script[type="application/ld+json"]').all();
    const data = [];
    for (const script of scripts) {
        const content = await script.textContent();
        if (content) {
            try {
                data.push(JSON.parse(content));
            }
            catch (e) {
                (0, LogHelper_1.LogHelper_warn)('Failed to parse JSON-LD:', e);
            }
        }
    }
    return data;
}
function TestsHelper_getUrl({ url, withoutPort = false }) {
    const urlObj = new URL(url);
    if (process.env.NODE_ENV !== 'production') {
        return urlObj.href.replace(urlObj.origin, `${withoutPort ? 'http://localhost' : 'http://localhost:4321'}`);
    }
    if (process.env.ACCELERATOR_VARIANT_BASE64) {
        urlObj.searchParams.set('__acc_variant', process.env.ACCELERATOR_VARIANT_BASE64);
        return urlObj.href;
    }
    return url;
}
async function TestsHelper_elementExists({ page, playwrightTest, locatorOptions, selector, description }) {
    await playwrightTest.test.step(description, async () => {
        await playwrightTest.expect(await page.locator(selector, locatorOptions).count()).toBeGreaterThan(0);
    });
}
async function TestsHelper_elementNotEmpty({ page, playwrightTest, description, selector, locatorOptions }) {
    await playwrightTest.test.step(description, async () => {
        await playwrightTest.expect(await page.locator(selector, locatorOptions)).not.toBeEmpty();
    });
}
async function TestsHelper_elementContainsText({ page, playwrightTest, description, selector, locatorOptions, expectedText }) {
    await playwrightTest.test.step(description, async () => {
        await playwrightTest.expect(await page.locator(selector, locatorOptions)).toHaveText(expectedText);
    });
}
function TestsHelper_attachDOMAtFailedTests({ playwrightTest }) {
    playwrightTest.test.afterEach(async ({ page }) => {
        if (playwrightTest.test.info().error) {
            await playwrightTest.test.info().attach("DOM", { body: await page.content(), contentType: "text/html" });
        }
    });
}
async function TestsHelper_setupPageRoutes(page, { domains = ['ocdn.eu'] } = {}) {
    for (const domain of domains) {
        await page.route(`**://${domain}/**`, async (route) => {
            try {
                const url = route.request().url();
                const response = await fetch(url);
                const body = Buffer.from(await response.arrayBuffer());
                const headers = {};
                response.headers.forEach((value, key) => { headers[key] = value; });
                await route.fulfill({ status: response.status, headers, body });
            }
            catch {
                await route.abort('connectionfailed');
            }
        });
    }
}
function TestsHelper_isSiteHost(url, pageUrl, ownHosts) {
    let host;
    try {
        host = new URL(url).hostname;
    }
    catch {
        return false;
    }
    let hosts = ownHosts;
    if (!hosts) {
        let pageHost = 'localhost';
        try {
            pageHost = new URL(pageUrl).hostname;
        }
        catch {
        }
        const labels = pageHost.split('.');
        hosts = [labels.length > 2 ? labels.slice(-2).join('.') : pageHost, 'ocdn.eu'];
    }
    return hosts.some(siteHost => host === siteHost || host.endsWith('.' + siteHost) && siteHost !== 'ocdn.eu');
}
const pageGuardIssues = new WeakMap();
function TestsHelper_installPageGuards({ playwrightTest, ownHosts, ignore = [] }) {
    playwrightTest.test.beforeEach(async ({ page }) => {
        const issues = [];
        pageGuardIssues.set(page, issues);
        const add = (message) => {
            if (!ignore.some(pattern => pattern.test(message))) {
                issues.push(message);
            }
        };
        const isSite = (url) => TestsHelper_isSiteHost(url, page.url(), ownHosts);
        page.on('pageerror', error => add(`JavaScript error: ${error.message}`));
        page.on('console', message => {
            var _a;
            if (message.type() !== 'error' || /^Failed to load resource/.test(message.text())) {
                return;
            }
            const location = ((_a = message.location()) === null || _a === void 0 ? void 0 : _a.url) || '';
            if (location && !isSite(location)) {
                return;
            }
            add(`console.error: ${message.text()} (${location || 'inline script'})`);
        });
        page.on('response', response => {
            if (response.status() >= 400 && isSite(response.url())) {
                add(`HTTP ${response.status()}: ${response.url()}`);
            }
        });
        page.on('requestfailed', request => {
            var _a;
            const errorText = ((_a = request.failure()) === null || _a === void 0 ? void 0 : _a.errorText) || '';
            if (!errorText.includes('ERR_ABORTED') && isSite(request.url())) {
                add(`request failed (${errorText}): ${request.url()}`);
            }
        });
    });
    playwrightTest.test.afterEach(async ({ page }) => {
        const issues = [...new Set(pageGuardIssues.get(page) || [])];
        if (!issues.length) {
            return;
        }
        await playwrightTest.test.info().attach('page guard issues', { body: issues.join('\n'), contentType: 'text/plain' });
        playwrightTest.expect(issues, `The page had JavaScript errors or failed requests of the site:\n${issues.slice(0, 20).join('\n')}`).toEqual([]);
    });
}
//# sourceMappingURL=TestsHelper.js.map