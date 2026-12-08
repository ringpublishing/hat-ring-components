import {
    AbstractWebsitesWidgetConfigDefaultParams,
    AbstractWebsitesWidgetConfigParamsDescription
} from "../../../../types/abstracts";

export let StorySharingWebsitesConfig = {
    "sections": [],
    "defaultParams": {},
    "paramsDescription": {},
    "modules": {
        "storySharing_wdg": {
            "name": "Story sharing",
            "description": "Share button on story pages: the native share sheet of the device, or a popup with share buttons",
            "defaultParams": {
                ...AbstractWebsitesWidgetConfigDefaultParams,
                "label": "",
                "platforms": ["facebook", "email", "x", "linkedin", "copyLink"],
                "customPlatforms": [],
                "nativeShare": true,
                "widgetType": "storySharing",
            },
            "paramsDescription": {
                ...AbstractWebsitesWidgetConfigParamsDescription,
                "label": {
                    "name": "Label",
                    "description": "Text next to the share button. Empty: the translation (Translations) of \"Share article\" for the site language",
                    "type": "textfield"
                },
                "platforms": {
                    "name": "Share buttons",
                    "description": "Built in buttons in the popup, always in this order. Empty: all of them",
                    "type": "select",
                    "allowBlank": true,
                    "multiSelect": true,
                    "items": [
                        ["facebook", "Facebook"],
                        ["email", "E-mail"],
                        ["x", "X"],
                        ["linkedin", "LinkedIn"],
                        ["copyLink", "Copy link"]
                    ],
                    "required": false
                },
                "customPlatforms": {
                    "name": "Custom share buttons",
                    "description": "Shown after the built in buttons, in this order. key: a new key adds a button, the key of a built in one (facebook, email, x, linkedin, copyLink) changes it, share changes the icon of the share button. url: share address, {url}, {title} and {text} are replaced with the article URL, its title and the share text (http(s), mailto:, sms: or tel:). icon: SVG code (drawn in the icon colour of the site unless it sets its own fill) or the URL of an image file (PNG, SVG, WebP...). Empty name, url or icon: the built in value, a new button without an icon gets the share icon. hidden: hides the button",
                    "type": "treeobject",
                    "properties": [
                        {"name": "key", "type": "textfield"},
                        {"name": "name", "type": "textfield"},
                        {"name": "url", "type": "textfield"},
                        {"name": "icon", "type": "code"},
                        {"name": "hidden", "type": "checkbox"}
                    ],
                    "required": false
                },
                "nativeShare": {
                    "name": "Native share",
                    "description": "On touch devices (phones, tablets) whose browser supports it, open the share sheet of the device instead of the popup",
                    "type": "checkbox"
                },
            }
        }
    }
}
