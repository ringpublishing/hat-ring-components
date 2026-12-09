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
            "description": "Share button on story pages: the native share sheet of the device, or a popup with share buttons",
            "defaultParams": {
                ...AbstractWebsitesWidgetConfigDefaultParams,
                "label": "",
                "platforms": ["facebook", "email", "x", "linkedin", "copyLink"],
                "customPlatforms": [],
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
                        {"name": "url", "type": "textfield", "description": "Share link; {url} = article link, {title} = article title, {text} = share text"},
                        {"name": "icon", "type": "textfield", "description": "SVG code or image URL"}
                    ],
                    "required": false
                },
            }
        }
    }
}
