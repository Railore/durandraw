// Library menu state shared by dialogs that need to know whether it's open.

import { createSignal } from "solid-js";

import "./LibraryMenu.scss";

const [readLibraryMenuOpen, setIsLibraryMenuOpen] = createSignal(false);

export { readLibraryMenuOpen, setIsLibraryMenuOpen };
