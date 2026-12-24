import clsx from "clsx";

import { t } from "../../i18n";
import { Button } from "../Button";
import { ArrowRightIcon } from "../icons";

import { TTDDialogSubmitShortcut } from "./TTDDialogSubmitShortcut";

import type { ReactNode } from "react";

export const TTDDialogPanel = ({
  children,
  onInsert,
}: {
  children: ReactNode;
  onInsert?: () => void;
}) => (
  <div className="ttd-dialog-panel">
    {children}
    <div
      className={clsx("ttd-dialog-panel-button-container", {
        invisible: !onInsert,
      })}
      style={{ justifyContent: "flex-start" }}
    >
      {onInsert && (
        <>
          <Button className="ttd-dialog-panel-button" onSelect={onInsert}>
            <div>
              {t("mermaid.button")}
              <span>{ArrowRightIcon}</span>
            </div>
          </Button>
          <TTDDialogSubmitShortcut />
        </>
      )}
    </div>
  </div>
);
