import {AbstractWidgetConfig, WidgetParams} from "../../../../types/types";

export type StorySharingPlatform = 'facebook' | 'email' | 'x' | 'linkedin' | 'copyLink';

export interface StorySharingPlatformDefinition {
    name?: string,
    url?: string,
    Icon?: any,
    svg?: string,
    src?: string,
}

// A row of the customPlatforms list in the widget configuration
export interface StorySharingCustomPlatform {
    readonly key?: string,
    readonly name?: string,
    readonly url?: string,
    readonly icon?: string,
    readonly hidden?: boolean,
}

export interface StorySharingWidgetConfig extends AbstractWidgetConfig {
    readonly label?: string,
    readonly platforms?: StorySharingPlatform[],
    readonly customPlatforms?: StorySharingCustomPlatform[],
    readonly nativeShare?: boolean,
}

export interface StorySharingTexts {
    label?: string,
    shareText?: string,
    copiedText?: string,
    copyLinkText?: string,
    emailText?: string,
}

export interface StorySharingExtendableAttributes {
    texts?: StorySharingTexts,
}

export interface StorySharingParams extends WidgetParams {
    widgetConfig: StorySharingWidgetConfig,
    extendableAttributes?: StorySharingExtendableAttributes,
}
