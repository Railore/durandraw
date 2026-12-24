import type {
  OrderedExcalidrawElement,
  SceneElementsMap,
} from "@excalidraw/element/types";

import type { AppProps, AppState, BinaryFiles } from "../types";

type EditorCommit = {
  prevProps: AppProps;
  prevState: AppState;
  renderOverridesUpdatePending: boolean;
  getProps: () => AppProps;
  getState: () => AppState;
  getFiles: () => BinaryFiles;
  updateFontProps: (prevProps: AppProps) => void;
  prepare: () => {
    elements: readonly OrderedExcalidrawElement[];
    elementsMap: SceneElementsMap;
  };
  commitStore: (elementsMap: SceneElementsMap, state: AppState) => void;
  updateFontState: (prevState: AppState) => void;
  emitChange: NonNullable<AppProps["onChange"]>;
};

export const commitEditorUpdate = ({
  prevProps,
  prevState,
  renderOverridesUpdatePending,
  getProps,
  getState,
  getFiles,
  updateFontProps,
  prepare,
  commitStore,
  updateFontState,
  emitChange,
}: EditorCommit) => {
  // Only a requested visual update can skip the document pipeline. Real
  // props/state changes batched with it must still commit and notify.
  if (
    renderOverridesUpdatePending &&
    prevProps === getProps() &&
    prevState === getState()
  ) {
    return;
  }

  updateFontProps(prevProps);
  const { elements, elementsMap } = prepare();
  commitStore(elementsMap, getState());
  updateFontState(prevState);

  // Publishing while loading could overwrite the saved scene with empty data.
  if (!getState().isLoading) {
    getProps().onChange?.(elements, getState(), getFiles());
    emitChange(elements, getState(), getFiles());
  }
};
