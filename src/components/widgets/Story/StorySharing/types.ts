import {AbstractWidgetConfig, WidgetParams} from "../../../../types/types";

export type StorySharingPlatform = 'facebook' | 'email' | 'x' | 'linkedin' | 'copyLink';

export interface StorySharingWidgetConfig extends AbstractWidgetConfig {
    readonly label?: string,
    readonly platforms?: StorySharingPlatform[],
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
    icons?: Partial<Record<StorySharingPlatform | 'share', any>>,
    texts?: StorySharingTexts,
}

export interface StorySharingParams extends WidgetParams {
    widgetConfig: StorySharingWidgetConfig,
    extendableAttributes?: StorySharingExtendableAttributes,
}
