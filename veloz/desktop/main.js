import "../shared/css/tokens.css"
import "../shared/css/base.css"
import "../shared/css/sections.css"
import "../shared/css/desktop.css"
import { boot } from "../shared/js/boot.js"
import { SECTIONS } from "../shared/js/sectionlist.js"

boot({ mode: "d", sections: SECTIONS })
