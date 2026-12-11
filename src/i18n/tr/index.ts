// Türkçe metinler: her dosya bir kaynak dosyasının metinleri (ui-: ekranlar)
import flow from "./flow";
import gear from "./gear";
import gender from "./gender";
import nights from "./nights";
import notebook from "./notebook";
import people from "./people";
import rules from "./rules";
import story from "./story";
import ui_App from "./ui-App";
import ui_CallVisual from "./ui-CallVisual";
import ui_Docs from "./ui-Docs";
import ui_Night from "./ui-Night";
import ui_Notebook from "./ui-Notebook";
import ui_Screens from "./ui-Screens";
import ui_SoundButton from "./ui-SoundButton";
import ui_Settings from "./ui-Settings";
import ui_Visuals from "./ui-Visuals";
import crowd from "./crowd";
import arcs from "./arcs";

export default { ...flow, ...gear, ...gender, ...nights, ...notebook, ...people, ...rules, ...story, ...ui_App, ...ui_CallVisual, ...ui_Docs, ...ui_Night, ...ui_Notebook, ...ui_Screens, ...ui_SoundButton, ...ui_Settings, ...ui_Visuals, ...crowd, ...arcs } as Record<string, string>;
