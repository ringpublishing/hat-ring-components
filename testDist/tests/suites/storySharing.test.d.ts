import { PlaywrightTest } from "../types.js";
import type { Page } from "playwright/test";
export declare function TestStorySharing_mockShareSheet({ page, available }: {
    page: Page;
    available: boolean;
}): Promise<void>;
export declare function TestStorySharing_popup({ page, playwrightTest, widgetSelector, expectedPlatforms, expectedCopiedText, narrowViewportWidth }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    widgetSelector?: string;
    expectedPlatforms?: string[];
    expectedCopiedText?: string;
    narrowViewportWidth?: number;
}): Promise<void>;
export declare function TestStorySharing_nativeShare({ page, playwrightTest, widgetSelector }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    widgetSelector?: string;
}): Promise<void>;
export declare function TestStorySharing_moreButton({ page, playwrightTest, widgetSelector, expectedName }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    widgetSelector?: string;
    expectedName?: string;
}): Promise<void>;
