/** @jsxImportSource solid-js */

import { KEYS, isDarwin, isFirefox, isWindows } from "@excalidraw/common";

import { getShortcutFromShortcutName } from "../actions/shortcuts";
import { probablySupportsClipboardBlob } from "../clipboard";
import { getShortcutKey } from "../shortcut";

import { createTranslation } from "./createTranslation";

import type { t as translateText } from "../i18n";
import type { JSX } from "solid-js";

const Section = (props: { title: string; children: JSX.Element }) => (
  <>
    <h3>{props.title}</h3>
    <div class="HelpDialog__islands-container">{props.children}</div>
  </>
);

const ShortcutIsland = (props: {
  caption: string;
  children: JSX.Element;
  class: string;
}) => (
  <div class={`HelpDialog__island ${props.class}`}>
    <h4 class="HelpDialog__island-title">{props.caption}</h4>
    <div class="HelpDialog__island-content">{props.children}</div>
  </div>
);

const upperCaseSingleChars = (str: string) => {
  return str.replace(/\b[a-z]\b/, (c) => c.toUpperCase());
};

export const HelpShortcuts = (props: { canToggleTheme: boolean }) => {
  const translate = createTranslation();
  const t: typeof translateText = (...args) => translate()(...args);
  const Shortcut = (shortcutProps: {
    label: string;
    shortcuts: string[];
    isOr?: boolean;
  }) => (
    <div class="HelpDialog__shortcut">
      <div>{shortcutProps.label}</div>
      <div class="HelpDialog__key-container">
        {shortcutProps.shortcuts.map((shortcut, index) => {
          const keys = shortcut.endsWith("++")
            ? [...shortcut.slice(0, -2).split("+"), "+"]
            : shortcut.split("+");
          return (
            <>
              {index > 0 && shortcutProps.isOr !== false && t("helpDialog.or")}
              {keys.map((key) => (
                <kbd class="HelpDialog__key">{upperCaseSingleChars(key)}</kbd>
              ))}
            </>
          );
        })}
      </div>
    </div>
  );

  return (
    <Section title={t("helpDialog.shortcuts")}>
      <ShortcutIsland
        class="HelpDialog__island--tools"
        caption={t("helpDialog.tools")}
      >
        <Shortcut label={t("toolBar.hand")} shortcuts={[KEYS.H]} />
        <Shortcut
          label={t("toolBar.selection")}
          shortcuts={[KEYS.V, KEYS["1"]]}
        />
        <Shortcut
          label={t("toolBar.rectangle")}
          shortcuts={[KEYS.R, KEYS["2"]]}
        />
        <Shortcut
          label={t("toolBar.diamond")}
          shortcuts={[KEYS.D, KEYS["3"]]}
        />
        <Shortcut
          label={t("toolBar.ellipse")}
          shortcuts={[KEYS.O, KEYS["4"]]}
        />
        <Shortcut label={t("toolBar.arrow")} shortcuts={[KEYS.A, KEYS["5"]]} />
        <Shortcut label={t("toolBar.line")} shortcuts={[KEYS.L, KEYS["6"]]} />
        <Shortcut
          label={t("toolBar.freedraw")}
          shortcuts={[KEYS.P, KEYS["7"]]}
        />
        <Shortcut label={t("toolBar.text")} shortcuts={[KEYS.T, KEYS["8"]]} />
        <Shortcut label={t("toolBar.stickynote")} shortcuts={[KEYS.N]} />
        <Shortcut label={t("toolBar.image")} shortcuts={[KEYS["9"]]} />
        <Shortcut label={t("toolBar.eraser")} shortcuts={[KEYS.E, KEYS["0"]]} />
        <Shortcut label={t("toolBar.frame")} shortcuts={[KEYS.F]} />
        <Shortcut label={t("toolBar.laser")} shortcuts={[KEYS.K]} />
        <Shortcut label={t("toolBar.bucketfill")} shortcuts={[KEYS.B]} />
        <Shortcut
          label={t("labels.eyeDropper")}
          shortcuts={[KEYS.I, "Shift+S", "Shift+G"]}
        />
        <Shortcut
          label={t("helpDialog.editLineArrowPoints")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Enter")]}
        />
        <Shortcut
          label={t("helpDialog.editText")}
          shortcuts={[getShortcutKey("Enter")]}
        />
        <Shortcut
          label={t("helpDialog.textNewLine")}
          shortcuts={[getShortcutKey("Enter"), getShortcutKey("Shift+Enter")]}
        />
        <Shortcut
          label={t("helpDialog.textFinish")}
          shortcuts={[getShortcutKey("Esc"), getShortcutKey("CtrlOrCmd+Enter")]}
        />
        <Shortcut
          label={t("helpDialog.curvedArrow")}
          shortcuts={[
            "A",
            t("helpDialog.click"),
            t("helpDialog.click"),
            t("helpDialog.click"),
          ]}
          isOr={false}
        />
        <Shortcut
          label={t("helpDialog.curvedLine")}
          shortcuts={[
            "L",
            t("helpDialog.click"),
            t("helpDialog.click"),
            t("helpDialog.click"),
          ]}
          isOr={false}
        />
        <Shortcut
          label={t("helpDialog.cropStart")}
          shortcuts={[t("helpDialog.doubleClick"), getShortcutKey("Enter")]}
          isOr={true}
        />
        <Shortcut
          label={t("helpDialog.cropFinish")}
          shortcuts={[getShortcutKey("Enter"), getShortcutKey("Escape")]}
          isOr={true}
        />
        <Shortcut label={t("toolBar.lock")} shortcuts={[KEYS.Q]} />
        <Shortcut
          label={t("helpDialog.preventBinding")}
          shortcuts={[getShortcutKey("CtrlOrCmd")]}
        />
        <Shortcut
          label={t("toolBar.link")}
          shortcuts={[getShortcutKey("CtrlOrCmd+K")]}
        />
        <Shortcut
          label={t("toolBar.convertElementType")}
          shortcuts={["Tab", "Shift+Tab"]}
          isOr={true}
        />
      </ShortcutIsland>
      <ShortcutIsland
        class="HelpDialog__island--view"
        caption={t("helpDialog.view")}
      >
        <Shortcut
          label={t("buttons.zoomIn")}
          shortcuts={[getShortcutKey("CtrlOrCmd++")]}
        />
        <Shortcut
          label={t("buttons.zoomOut")}
          shortcuts={[getShortcutKey("CtrlOrCmd+-")]}
        />
        <Shortcut
          label={t("buttons.resetZoom")}
          shortcuts={[getShortcutKey("CtrlOrCmd+0")]}
        />
        <Shortcut label={t("helpDialog.zoomToFit")} shortcuts={["Shift+1"]} />
        <Shortcut
          label={t("helpDialog.zoomToSelection")}
          shortcuts={["Shift+2"]}
        />
        <Shortcut
          label={t("helpDialog.movePageUpDown")}
          shortcuts={["PgUp/PgDn"]}
        />
        <Shortcut
          label={t("helpDialog.movePageLeftRight")}
          shortcuts={["Shift+PgUp/PgDn"]}
        />
        <Shortcut
          label={t("buttons.zenMode")}
          shortcuts={[getShortcutKey("Alt+Z")]}
        />
        <Shortcut
          label={t("buttons.objectsSnapMode")}
          shortcuts={[getShortcutKey("Alt+S")]}
        />
        <Shortcut
          label={t("labels.toggleGrid")}
          shortcuts={[getShortcutKey("CtrlOrCmd+'")]}
        />
        <Shortcut
          label={t("labels.viewMode")}
          shortcuts={[getShortcutKey("Alt+R")]}
        />
        {props.canToggleTheme && (
          <Shortcut
            label={t("labels.toggleTheme")}
            shortcuts={[getShortcutKey("Alt+Shift+D")]}
          />
        )}
        <Shortcut
          label={t("stats.fullTitle")}
          shortcuts={[getShortcutKey("Alt+/")]}
        />
        <Shortcut
          label={t("search.title")}
          shortcuts={[getShortcutFromShortcutName("searchMenu")]}
        />
        <Shortcut
          label={t("commandPalette.title")}
          shortcuts={
            isFirefox
              ? [getShortcutFromShortcutName("commandPalette")]
              : [
                  getShortcutFromShortcutName("commandPalette"),
                  getShortcutFromShortcutName("commandPalette", 1),
                ]
          }
        />
      </ShortcutIsland>
      <ShortcutIsland
        class="HelpDialog__island--editor"
        caption={t("helpDialog.editor")}
      >
        <Shortcut
          label={t("helpDialog.createFlowchart")}
          shortcuts={[getShortcutKey(`CtrlOrCmd+Arrow Key`)]}
          isOr={true}
        />
        <Shortcut
          label={t("helpDialog.navigateFlowchart")}
          shortcuts={[getShortcutKey(`Alt+Arrow Key`)]}
          isOr={true}
        />
        <Shortcut
          label={t("labels.moveCanvas")}
          shortcuts={[
            getShortcutKey(`Space+${t("helpDialog.drag")}`),
            getShortcutKey(`Wheel+${t("helpDialog.drag")}`),
          ]}
          isOr={true}
        />
        <Shortcut
          label={t("buttons.clearReset")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Delete")]}
        />
        <Shortcut
          label={t("labels.delete")}
          shortcuts={[getShortcutKey("Delete")]}
        />
        <Shortcut
          label={t("labels.cut")}
          shortcuts={[getShortcutKey("CtrlOrCmd+X")]}
        />
        <Shortcut
          label={t("labels.copy")}
          shortcuts={[getShortcutKey("CtrlOrCmd+C")]}
        />
        <Shortcut
          label={t("labels.paste")}
          shortcuts={[getShortcutKey("CtrlOrCmd+V")]}
        />
        <Shortcut
          label={t("labels.pasteAsPlaintext")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+V")]}
        />
        <Shortcut
          label={t("labels.selectAll")}
          shortcuts={[getShortcutKey("CtrlOrCmd+A")]}
        />
        <Shortcut
          label={t("labels.multiSelect")}
          shortcuts={[getShortcutKey(`Shift+${t("helpDialog.click")}`)]}
        />
        <Shortcut
          label={t("helpDialog.deepSelect")}
          shortcuts={[getShortcutKey(`CtrlOrCmd+${t("helpDialog.click")}`)]}
        />
        <Shortcut
          label={t("helpDialog.deepBoxSelect")}
          shortcuts={[getShortcutKey(`CtrlOrCmd+${t("helpDialog.drag")}`)]}
        />
        {/* firefox supports clipboard API under a flag, so we'll
                show users what they can do in the error message */}
        {(probablySupportsClipboardBlob || isFirefox) && (
          <Shortcut
            label={t("labels.copyAsPng")}
            shortcuts={[getShortcutKey("Shift+Alt+C")]}
          />
        )}
        <Shortcut
          label={t("labels.copyStyles")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Alt+C")]}
        />
        <Shortcut
          label={t("labels.pasteStyles")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Alt+V")]}
        />
        <Shortcut
          label={t("labels.sendToBack")}
          shortcuts={[
            isDarwin
              ? getShortcutKey("CtrlOrCmd+Alt+[")
              : getShortcutKey("CtrlOrCmd+Shift+["),
          ]}
        />
        <Shortcut
          label={t("labels.bringToFront")}
          shortcuts={[
            isDarwin
              ? getShortcutKey("CtrlOrCmd+Alt+]")
              : getShortcutKey("CtrlOrCmd+Shift+]"),
          ]}
        />
        <Shortcut
          label={t("labels.sendBackward")}
          shortcuts={[getShortcutKey("CtrlOrCmd+[")]}
        />
        <Shortcut
          label={t("labels.bringForward")}
          shortcuts={[getShortcutKey("CtrlOrCmd+]")]}
        />
        <Shortcut
          label={t("labels.alignTop")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+Up")]}
        />
        <Shortcut
          label={t("labels.alignBottom")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+Down")]}
        />
        <Shortcut
          label={t("labels.alignLeft")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+Left")]}
        />
        <Shortcut
          label={t("labels.alignRight")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+Right")]}
        />
        <Shortcut
          label={t("labels.duplicateSelection")}
          shortcuts={[
            getShortcutKey("CtrlOrCmd+D"),
            getShortcutKey(`Alt+${t("helpDialog.drag")}`),
          ]}
        />
        <Shortcut
          label={t("helpDialog.toggleElementLock")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+L")]}
        />
        <Shortcut
          label={t("buttons.undo")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Z")]}
        />
        <Shortcut
          label={t("buttons.redo")}
          shortcuts={
            isWindows
              ? [
                  getShortcutKey("CtrlOrCmd+Y"),
                  getShortcutKey("CtrlOrCmd+Shift+Z"),
                ]
              : [getShortcutKey("CtrlOrCmd+Shift+Z")]
          }
        />
        <Shortcut
          label={t("labels.group")}
          shortcuts={[getShortcutKey("CtrlOrCmd+G")]}
        />
        <Shortcut
          label={t("labels.ungroup")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+G")]}
        />
        <Shortcut
          label={t("labels.toggleWrap")}
          shortcuts={[getShortcutKey("W")]}
        />
        <Shortcut
          label={t("labels.toggleAutoResize")}
          shortcuts={[getShortcutKey("Alt+W")]}
        />
        <Shortcut
          label={t("labels.flipHorizontal")}
          shortcuts={[getShortcutKey("Shift+H")]}
        />
        <Shortcut
          label={t("labels.flipVertical")}
          shortcuts={[getShortcutKey("Shift+V")]}
        />
        <Shortcut
          label={t("labels.showStroke")}
          shortcuts={[getShortcutKey("S")]}
        />
        <Shortcut
          label={t("labels.showBackground")}
          shortcuts={[getShortcutKey("G")]}
        />
        <Shortcut
          label={t("labels.showFonts")}
          shortcuts={[getShortcutKey("Shift+F")]}
        />
        <Shortcut
          label={t("labels.decreaseFontSize")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+<")]}
        />
        <Shortcut
          label={t("labels.increaseFontSize")}
          shortcuts={[getShortcutKey("CtrlOrCmd+Shift+>")]}
        />
      </ShortcutIsland>
    </Section>
  );
};
