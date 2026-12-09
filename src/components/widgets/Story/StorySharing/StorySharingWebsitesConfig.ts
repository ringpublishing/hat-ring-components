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
                    "description": "Text next to the share button. Empty: no text",
                    "type": "textfield"
                },
                "platforms": {
                    "name": "Share buttons",
                    "description": "Default buttons, in this order",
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
                    "description": "Added after the default buttons",
                    "type": "treeobject",
                    "properties": [
                        {"name": "name", "type": "textfield", "description": "Button name, e.g. WhatsApp"},
                        {"name": "url", "type": "textfield", "description": "Share link; {url} = article link, {title} = article title"},
                        {"name": "icon", "type": "code", "description": "SVG code or image URL"}
                    ],
                    "required": false
                },
                "shareIcon": {
                    "name": "Share button icon",
                    "description": "SVG code or image URL. Empty: default icon",
                    "type": "code",
                    "required": false
                },
                "nativeShare": {
                    "name": "Native share",
                    "description": "Phones and tablets: the system share sheet instead of the popup",
                    "type": "checkbox"
                },
            }
        }
    }
}
