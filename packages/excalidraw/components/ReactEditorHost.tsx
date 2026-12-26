import React from "react";
import { flushSync, unstable_batchedUpdates } from "react-dom";

import App from "./App";

import type { AppProps, AppState } from "../types";

// Keep React's batching and before/after-DOM commit order for the React UI.
export class ReactEditorHost extends React.Component<AppProps, AppState> {
  private readonly editor: App;

  constructor(props: AppProps) {
    super(props);
    this.editor = new App({
      getProps: () => this.props,
      getState: () => this.state,
      setState: (update, callback) => this.setState(update, callback),
      requestRender: () => this.forceUpdate(),
      batchUpdates: unstable_batchedUpdates,
      flushUpdates: flushSync,
    });
    this.state = this.editor.state;
  }

  componentDidMount() {
    void this.editor.mount();
  }

  componentWillUnmount() {
    this.editor.unmount();
  }

  getSnapshotBeforeUpdate(_prevProps: AppProps, prevState: AppState) {
    this.editor.beforeRenderCommit(prevState);
    return null;
  }

  componentDidUpdate(prevProps: AppProps, prevState: AppState) {
    this.editor.commit(prevProps, prevState);
  }

  render() {
    return this.editor.render();
  }
}
