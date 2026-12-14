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
            "description": "Share button on story pages: a popup with share buttons and a More button for the system share sheet; phones and tablets can open the system share sheet at once",
            "defaultParams": {
                ...AbstractWebsitesWidgetConfigDefaultParams,
                "label": "",
                "platforms": ["facebook", "email", "x", "linkedin", "copyLink"],
                "customPlatforms": [],
                "touchSystemShare": true,
                "moreButton": true,
                "moreLabel": "",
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
                "touchSystemShare": {
                    "name": "System share sheet on phones and tablets",
                    "description": "On: phones and tablets open the share sheet of the system at once (its apps, not the buttons above). Off: the popup",
                    "type": "checkbox"
                },
                "moreButton": {
                    "name": "More button",
                    "description": "Last button of the popup, opens the share sheet of the system (shown only where the browser has one)",
                    "type": "checkbox"
                },
                "moreLabel": {
                    "name": "More button name",
                    "description": "Name of the More button (tooltip and screen readers). Empty: the translation of More",
                    "type": "textfield"
                },
            }
        }
    }
}
