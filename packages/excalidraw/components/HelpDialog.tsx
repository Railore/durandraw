import { actionToggleTheme } from "../actions";
import { t } from "../i18n";

import { useExcalidrawActionManager } from "./App.context";
import { Dialog } from "./Dialog";
import { HelpShortcuts } from "./HelpShortcuts.solid";
import { ExternalLinkIcon, GithubIcon, youtubeIcon } from "./icons";
import { mountSolidView } from "./mountSolidView";

import "./HelpDialog.scss";

const HelpShortcutReference = mountSolidView(HelpShortcuts);

const Header = () => (
  <div className="HelpDialog__header">
    <a
      className="HelpDialog__btn"
      href="https://docs.excalidraw.com"
      target="_blank"
      rel="noopener"
    >
      <div className="HelpDialog__link-icon">{ExternalLinkIcon}</div>
      {t("helpDialog.documentation")}
    </a>
    <a
      className="HelpDialog__btn"
      href="https://plus.excalidraw.com/blog"
      target="_blank"
      rel="noopener"
    >
      <div className="HelpDialog__link-icon">{ExternalLinkIcon}</div>
      {t("helpDialog.blog")}
    </a>
    <a
      className="HelpDialog__btn"
      href="https://github.com/excalidraw/excalidraw/issues"
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="HelpDialog__link-icon">{GithubIcon}</div>
      {t("helpDialog.github")}
    </a>
    <a
      className="HelpDialog__btn"
      href="https://youtube.com/@excalidraw"
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="HelpDialog__link-icon">{youtubeIcon}</div>
      YouTube
    </a>
  </div>
);

export const HelpDialog = ({ onClose }: { onClose?: () => void }) => {
  const actionManager = useExcalidrawActionManager();

  return (
    <Dialog
      onCloseRequest={onClose ?? (() => {})}
      title={t("helpDialog.title")}
      className="HelpDialog"
    >
      <Header />
      <HelpShortcutReference
        canToggleTheme={actionManager.isActionEnabled(actionToggleTheme)}
      />
    </Dialog>
  );
};
