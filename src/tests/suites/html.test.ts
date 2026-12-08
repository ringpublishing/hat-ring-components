import {PlaywrightTest} from "../types";
import type {Page} from "playwright/test";

/** A start tag with its attributes (quoted values may contain `>`). */
const START_TAG = /<([a-zA-Z][\w:-]*)((?:\s+[^\s"'=<>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s"'=<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const INTERNAL_URL = /https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|[a-z0-9.-]+\.svc\.cluster\.local)(:\d+)?[\/"'\s?]/gi;

async function TestsHtml_getRawHtml(page: Page): Promise<string> {
    const response = await page.request.get(page.url());
    return await response.text();
}

function TestsHtml_attributes(tagAttributes: string): {name: string, value: string}[] {
    return [...tagAttributes.matchAll(ATTRIBUTE)].map(match => ({name: match[1].toLowerCase(), value: match[2] ?? match[3] ?? match[4] ?? ''}));
}

function TestsHtml_siteHost(host: string): string {
    return host.replace(/^www\./, '');
}

/**
 * The HTML the server sends (raw response, not the DOM – the DOM keeps only the first of two equal attributes):
 * - no tag has an attribute twice (browsers use the first one; e.g. two `src` loaded the untransformed original)
 * - no `id` is used twice (`idsToSkip` for known exceptions; `checkDuplicateIds: false` to skip)
 * - canonical and og:url point to the tested host (a Host header that the framework does not trust makes them
 *   `http://localhost/...`)
 * - no URL of an internal host (localhost, 127.0.0.1, *.svc.cluster.local) when the page itself is not on one
 * - every JSON-LD block is valid JSON
 * Comments and the content of script/style/template/textarea are not checked for tags.
 */
export async function TestHtml_rawIntegrity({page, playwrightTest, checkDuplicateIds = true, idsToSkip = []}: {page: Page, playwrightTest: PlaywrightTest, checkDuplicateIds?: boolean, idsToSkip?: string[]}) {
    const {expect} = playwrightTest;

    await playwrightTest.test.step('HTML from the server should be well-formed (attributes, ids, URLs, JSON-LD)', async () => {
        const pageUrl = new URL(page.url());
        const html = await TestsHtml_getRawHtml(page);
        const problems: string[] = [];

        const markup = html
            .replace(/<!--[\s\S]*?-->/g, '')
            .replace(/<(script|style|template|textarea)\b([^>]*)>[\s\S]*?<\/\1>/gi, '<$1$2></$1>');
        const ids = new Map<string, number>();
        for (const tag of markup.matchAll(START_TAG)) {
            const attributes = TestsHtml_attributes(tag[2] || '');
            const seen = new Set<string>();
            const duplicated = [...new Set(attributes.map(attribute => attribute.name).filter(name => seen.has(name) || !seen.add(name)))];
            if (duplicated.length) {
                problems.push(`<${tag[1]}> has ${duplicated.join(', ')} more than once: ${tag[0].slice(0, 200)}`);
            }
            const id = attributes.find(attribute => attribute.name === 'id');
            if (id && id.value) {
                ids.set(id.value, (ids.get(id.value) || 0) + 1);
            }
        }
        if (checkDuplicateIds) {
            for (const [id, count] of ids) {
                if (count > 1 && !idsToSkip.includes(id)) {
                    problems.push(`id="${id}" is used ${count} times`);
                }
            }
        }

        const urlChecks: [string, RegExp, RegExp][] = [
            ['canonical', /<link\b[^>]*\brel="canonical"[^>]*>/i, /\bhref="([^"]*)"/i],
            ['og:url', /<meta\b[^>]*\bproperty="og:url"[^>]*>/i, /\bcontent="([^"]*)"/i],
        ];
        for (const [name, tagPattern, valuePattern] of urlChecks) {
            const tag = (html.match(tagPattern) || [])[0];
            const value = tag && (tag.match(valuePattern) || [])[1];
            if (!value) {
                continue;
            }
            try {
                const host = new URL(value, pageUrl).hostname;
                if (TestsHtml_siteHost(host) !== TestsHtml_siteHost(pageUrl.hostname)) {
                    problems.push(`${name} points to ${host}, the page is on ${pageUrl.hostname}: ${value}`);
                }
            } catch {
                problems.push(`${name} is not a URL: ${value}`);
            }
        }

        if (!/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(pageUrl.hostname)) {
            const internal = [...new Set((html.match(INTERNAL_URL) || []).map(url => url.slice(0, -1)))];
            if (internal.length) {
                problems.push(`URLs of internal hosts in the HTML: ${internal.slice(0, 5).join(', ')}`);
            }
        }

        for (const block of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
            try {
                JSON.parse(block[1]);
            } catch (error) {
                problems.push(`JSON-LD is not valid JSON (${(error as Error).message}): ${block[1].slice(0, 150)}`);
            }
        }

        expect(problems, `${problems.length} problems in the HTML of ${page.url()}:\n${problems.slice(0, 20).join('\n')}`).toEqual([]);
    });
}

/**
 * Resources of the page's own site load: at least `minFontPreloads` `<link rel="preload" as="font">` (font preloads
 * of HtmlInsert widgets disappeared when @astrojs/react 7 stripped link tags from React output), and every font
 * preload, stylesheet and script of the site's hosts answers 200 with a body (also catches assets that are gone while
 * a CDN still serves HTML referencing them). Third-party hosts are not requested.
 */
export async function TestHtml_headResources({page, playwrightTest, minFontPreloads = 0}: {page: Page, playwrightTest: PlaywrightTest, minFontPreloads?: number}) {
    const {expect} = playwrightTest;

    await playwrightTest.test.step('font preloads, stylesheets and scripts of the site should load', async () => {
        const pageUrl = new URL(page.url());
        const site = pageUrl.hostname.split('.').slice(-2).join('.');
        const html = await TestsHtml_getRawHtml(page);
        const markup = html.replace(/<!--[\s\S]*?-->/g, '');

        const fonts: string[] = [];
        const resources: string[] = [];
        for (const tag of markup.matchAll(START_TAG)) {
            const name = tag[1].toLowerCase();
            const attributes = TestsHtml_attributes(tag[2] || '');
            const get = (attributeName: string) => attributes.find(attribute => attribute.name === attributeName)?.value;
            if (name === 'link' && get('rel') === 'preload' && get('as') === 'font' && get('href')) {
                fonts.push(get('href')!);
                resources.push(get('href')!);
            } else if (name === 'link' && get('rel') === 'stylesheet' && get('href')) {
                resources.push(get('href')!);
            } else if (name === 'script' && get('src')) {
                resources.push(get('src')!);
            }
        }
        expect(fonts.length, `${fonts.length} font preloads, expected at least ${minFontPreloads}`).toBeGreaterThanOrEqual(minFontPreloads);

        const ownResources = [...new Set(resources.map(resource => new URL(resource, pageUrl).href))]
            .filter(resource => {
                const host = new URL(resource).hostname;
                return host === pageUrl.hostname || host === site || host.endsWith('.' + site);
            });
        const failed: string[] = [];
        for (const resource of ownResources) {
            try {
                const response = await page.request.get(resource);
                const body = await response.body();
                if (response.status() !== 200 || body.length === 0) {
                    failed.push(`HTTP ${response.status()}, ${body.length} bytes: ${resource}`);
                }
            } catch (error) {
                failed.push(`${(error as Error).message.split('\n')[0]}: ${resource}`);
            }
        }
        expect(failed, `${failed.length} of ${ownResources.length} resources of the site did not load:\n${failed.slice(0, 20).join('\n')}`).toEqual([]);
    });
}

/**
 * Headings (by default h1–h3) do not start with whitespace. Scripts read `textContent` (e.g. a mailto subject built
 * from the h1): Astro 7 with `compressHTML: true` turns every line break between tags into a space, so a heading written
 * over several lines in a component gets "    Title". Trailing spaces are not checked: they usually come from CMS titles.
 */
export async function TestHtml_textWithoutLeadingWhitespace({page, playwrightTest, selector = 'h1, h2, h3'}: {page: Page, playwrightTest: PlaywrightTest, selector?: string}) {
    const {expect} = playwrightTest;

    await playwrightTest.test.step(`text of "${selector}" should not start with whitespace`, async () => {
        const padded = await page.$$eval(selector, elements => elements
            .map(element => element.textContent || '')
            .filter(text => text.trim() !== '' && /^\s/.test(text))
            .map(text => JSON.stringify(text.slice(0, 80))));

        expect(padded, `${padded.length} elements matching "${selector}" start with whitespace:\n${padded.slice(0, 10).join('\n')}`).toEqual([]);
    });
}
