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
                    "description": "Buttons in the popup, always in this order. Empty: all of them",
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
                "nativeShare": {
                    "name": "Native share",
                    "description": "On touch devices (phones, tablets) whose browser supports it, open the share sheet of the device instead of the popup",
                    "type": "checkbox"
                },
            }
        }
    }
}
