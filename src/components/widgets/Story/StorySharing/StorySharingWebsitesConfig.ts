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
                "shareIcon": "",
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
                    "description": "Library buttons in the popup, always in this order. Empty: none (only the custom share buttons)",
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
                    "description": "One row per button. A new key adds a button after the library ones; the key of a library button (facebook, email, x, linkedin, copyLink) changes it, also when it is not selected in Share buttons. name: label for screen readers and tooltip (empty: the library name, else the key). url: share address, {url}, {title} and {text} are replaced with the article URL, its title and the share text; http(s) opens a popup window, other addresses (mailto:, sms:, whatsapp:...) open in the same tab; a button without an address is not shown. icon: SVG code (starting with <, drawn in the icon colour of the site unless the code sets its own fill) or the address of an image file (empty: the library icon, else the share icon). To remove a library button, unselect it in Share buttons; to remove a custom one, delete its row",
                    "type": "treeobject",
                    "properties": [
                        {"name": "key", "type": "textfield"},
                        {"name": "name", "type": "textfield"},
                        {"name": "url", "type": "textfield"},
                        {"name": "icon", "type": "code"}
                    ],
                    "required": false
                },
                "shareIcon": {
                    "name": "Share button icon",
                    "description": "Icon of the button that opens the popup: SVG code (starting with <, drawn in the icon colour of the site unless the code sets its own fill) or the address of an image file. Empty: the library icon",
                    "type": "code",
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
