/** @jsxImportSource solid-js */

import { createUniqueId } from "solid-js";

import { DialogRoot } from "./DialogRoot.solid";
import { HelpShortcuts } from "./HelpShortcuts.solid";
import { actionIconPaths } from "./actionIconPaths";
import { createTranslation } from "./createTranslation";

import "./HelpDialog.scss";

import type { AppClassProperties } from "../types";

function HelpLink(props: {
  href: string;
  icon: "externalLink" | "github" | "youtube";
  label: string;
}) {
  const paths = actionIconPaths[props.icon];
  const youtube = props.icon === "youtube";
  return (
    <a
      class="HelpDialog__btn"
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div class="HelpDialog__link-icon">
        <svg
          aria-hidden="true"
          viewBox={youtube ? "0 0 24 24" : "0 0 20 20"}
          fill="none"
          stroke="currentColor"
          stroke-width={youtube ? 2 : 1.25}
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          {(typeof paths === "string" ? [paths] : paths).map((path) => (
            <path d={path} />
          ))}
        </svg>
      </div>
      {props.label}
    </a>
  );
}

export function HelpDialogView(props: {
  app: AppClassProperties;
  fullscreen: boolean;
  canToggleTheme: boolean;
  onClose: () => void;
}) {
  const translate = createTranslation();
  const titleId = createUniqueId();
  return (
    <DialogRoot
      app={props.app}
      fullscreen={props.fullscreen}
      className="HelpDialog"
      titleId={titleId}
      maxWidth={800}
      onCloseRequest={props.onClose}
      titleSlot={
        <span class="Dialog__titleContent">
          {translate()("helpDialog.title")}
        </span>
      }
      contentSlot={
        <div class="Dialog__content">
          <div class="HelpDialog__header">
            <HelpLink
              href="https://docs.excalidraw.com"
              icon="externalLink"
              label={translate()("helpDialog.documentation")}
            />
            <HelpLink
              href="https://plus.excalidraw.com/blog"
              icon="externalLink"
              label={translate()("helpDialog.blog")}
            />
            <HelpLink
              href="https://github.com/excalidraw/excalidraw/issues"
              icon="github"
              label={translate()("helpDialog.github")}
            />
            <HelpLink
              href="https://youtube.com/@excalidraw"
              icon="youtube"
              label="YouTube"
            />
          </div>
          <HelpShortcuts canToggleTheme={props.canToggleTheme} />
        </div>
      }
    />
  );
}
