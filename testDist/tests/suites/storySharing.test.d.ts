import { PlaywrightTest } from "../types.js";
import type { Page } from "playwright/test";
export declare function TestStorySharing_popup({ page, playwrightTest, widgetSelector, expectedPlatforms, narrowViewportWidth }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    widgetSelector?: string;
    expectedPlatforms?: string[];
    narrowViewportWidth?: number;
}): Promise<void>;
export declare function TestStorySharing_nativeShare({ page, playwrightTest, widgetSelector }: {
    page: Page;
    playwrightTest: PlaywrightTest;
    widgetSelector?: string;
}): Promise<void>;
