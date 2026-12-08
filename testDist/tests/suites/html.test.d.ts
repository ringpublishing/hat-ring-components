import { PlaywrightTest } from "../types";
import type { Page } from "playwright/test";
export declare function TestHtml_rawIntegrity({ page, playwrightTest, checkDuplicateIds, idsToSkip }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    checkDuplicateIds?: boolean;
    idsToSkip?: string[];
}): Promise<void>;
export declare function TestHtml_headResources({ page, playwrightTest, minFontPreloads }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    minFontPreloads?: number;
}): Promise<void>;
export declare function TestHtml_textWithoutLeadingWhitespace({ page, playwrightTest, selector }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    selector?: string;
}): Promise<void>;
