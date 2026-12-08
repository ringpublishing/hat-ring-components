import {AbstractWidgetConfig, WidgetParams} from "../../../../types/types";

export type StorySharingPlatform = 'facebook' | 'email' | 'x' | 'linkedin' | 'copyLink';

export interface StorySharingPlatformDefinition {
    name?: string,
    url?: string,
}

export interface StorySharingWidgetConfig extends AbstractWidgetConfig {
    readonly label?: string,
    readonly platforms?: (StorySharingPlatform | string)[],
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
    icons?: Partial<Record<StorySharingPlatform | 'share' | string, any>>,
    texts?: StorySharingTexts,
    platforms?: Record<string, StorySharingPlatformDefinition>,
}

export interface StorySharingParams extends WidgetParams {
    widgetConfig: StorySharingWidgetConfig,
    extendableAttributes?: StorySharingExtendableAttributes,
}
