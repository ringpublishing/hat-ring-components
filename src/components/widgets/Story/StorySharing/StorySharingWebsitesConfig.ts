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
            "name": "Article sharing widget",
            "description": "Share button on story pages",
            "defaultParams": {
                ...AbstractWebsitesWidgetConfigDefaultParams,
                "label": "",
                "platforms": ["facebook", "email", "x", "linkedin", "copyLink"],
                "customPlatforms": [],
                "touchSystemShare": true,
                "moreButton": true,
                "widgetType": "storySharing",
            },
            "paramsDescription": {
                ...AbstractWebsitesWidgetConfigParamsDescription,
                "label": {
                    "name": "Label",
                    "description": "Text next to the button",
                    "type": "textfield"
                },
                "platforms": {
                    "name": "Share buttons",
                    "description": "Shown in this order",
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
                    "name": "Custom buttons",
                    "description": "Shown after the share buttons",
                    "type": "treeobject",
                    "properties": [
                        {"name": "name", "type": "textfield", "description": "Button name"},
                        {"name": "url", "type": "textfield", "description": "Link: {url}, {title}, {text}"},
                        {"name": "icon", "type": "textfield", "description": "SVG code or image URL"}
                    ],
                    "required": false
                },
                "touchSystemShare": {
                    "name": "Phones: system sharing",
                    "description": "Opens the phone's share menu instead of the popup",
                    "type": "checkbox"
                },
                "moreButton": {
                    "name": "More button",
                    "description": "Opens the system share menu",
                    "type": "checkbox"
                },
            }
        }
    }
}
