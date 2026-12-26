import React from "react";
import { flushSync, unstable_batchedUpdates } from "react-dom";

import App from "./App";

import type { AppProps } from "../types";

// Keep React's batching and before/after-DOM commit order for the React UI.
export class ReactEditorHost extends React.Component<AppProps> {
  private readonly editor: App;

  constructor(props: AppProps) {
    super(props);
    this.editor = new App({
      getProps: () => this.props,
      requestRender: () => this.forceUpdate(),
      batchUpdates: unstable_batchedUpdates,
      flushUpdates: flushSync,
    });
  }

  componentDidMount() {
    void this.editor.mount();
  }

  componentWillUnmount() {
    this.editor.unmount();
  }

  getSnapshotBeforeUpdate() {
    this.editor.beforeRenderCommit(this.editor.readCommittedState());
    return null;
  }

  componentDidUpdate(prevProps: AppProps) {
    this.editor.finishRender(prevProps, (previous) =>
      this.editor.commit(prevProps, previous),
    );
  }

  render() {
    this.editor.prepareRender();
    return this.editor.render();
  }
}
