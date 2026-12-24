import { decodeSvgBase64Payload } from "../data/encode";
import { exportScene } from "../scene/export";

import { API } from "./helpers/api";

import type { ImportedDataState } from "../data/types";

describe("embedding scene data in SVG", () => {
  it("preserves the source element IDs", async () => {
    const rectangle = API.createElement({ type: "rectangle" });
    const ellipse = API.createElement({ type: "ellipse" });
    const sourceElements = [rectangle, ellipse];

    const svgNode = await exportScene({
      type: "svg",
      data: {
        elements: sourceElements,
        appState: {
          viewBackgroundColor: "#ffffff",
          gridModeEnabled: false,
        },
        files: null,
      },
      config: { embedScene: true },
    });

    const parsedString = decodeSvgBase64Payload({ svg: svgNode.outerHTML });
    const importedData: ImportedDataState = JSON.parse(parsedString);

    expect(sourceElements.map((element) => element.id)).toEqual(
      importedData.elements?.map((element) => element.id),
    );
  });
});
