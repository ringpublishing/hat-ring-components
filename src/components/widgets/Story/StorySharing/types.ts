import type {AstroGlobal} from "astro";
import {AbstractWidgetConfig, WidgetParams} from "../../../../types/types";

export type StorySharingBuiltInPlatform = 'facebook' | 'email' | 'x' | 'linkedin' | 'copyLink';

// An icon component (the library icons) or a text from the configuration: SVG code (starting with "<") or the address of an image file
export type StorySharingIconSource = AstroGlobal['self'] | string;

export interface StorySharingPlatformDefinition {
    name: string,
    url?: string,
    icon: StorySharingIconSource,
}

// A row of the customPlatforms list in the widget configuration
export interface StorySharingCustomPlatform {
    readonly name?: string,
    readonly url?: string,
    readonly icon?: string,
}

export interface StorySharingWidgetConfig extends AbstractWidgetConfig {
    readonly label?: string,
    readonly platforms?: StorySharingBuiltInPlatform[],
    readonly customPlatforms?: StorySharingCustomPlatform[],
    // Phones and tablets open the system share sheet at once instead of the popup; not set (configurations saved before it existed): on
    readonly touchSystemShare?: boolean,
    // Last button of the popup, opens the system share sheet where the browser has one; not set: on
    readonly moreButton?: boolean,
    readonly moreLabel?: string,
}

export interface StorySharingTexts {
    // Accessible name of the share button when the label param is empty
    label?: string,
    shareText?: string,
    copiedText?: string,
    copyLinkText?: string,
    emailText?: string,
    // Name of the More button when the moreLabel param is empty
    moreText?: string,
}

export interface StorySharingExtendableAttributes {
    texts?: StorySharingTexts,
}

export interface StorySharingParams extends WidgetParams {
    widgetConfig: StorySharingWidgetConfig,
    extendableAttributes?: StorySharingExtendableAttributes,
}
