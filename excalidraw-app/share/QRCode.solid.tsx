/** @jsxImportSource solid-js */

import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  Show,
} from "solid-js";

import { SpinnerView } from "@excalidraw/excalidraw/components/Spinner.solid";

interface QRCodeProps {
  value: string;
}

export function QRCodeView(props: QRCodeProps) {
  const [svgData, setSvgData] = createSignal<string | null>(null);
  const [error, setError] = createSignal(false);
  const readValue = createMemo(() => props.value);

  createEffect(() => {
    const value = readValue();
    let active = true;
    setSvgData(null);
    setError(false);

    import("./qrcode.chunk")
      .then(({ generateQRCodeSVG }) => {
        if (active) {
          try {
            setSvgData(generateQRCodeSVG(value));
          } catch {
            setError(true);
          }
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
        }
      });

    onCleanup(() => {
      active = false;
    });
  });

  return (
    <Show when={!error()} fallback={null}>
      <Show
        when={svgData()}
        fallback={
          <div class="ShareDialog__active__qrcode ShareDialog__active__qrcode--loading">
            <SpinnerView />
          </div>
        }
      >
        {(svg) => (
          <div
            class="ShareDialog__active__qrcode"
            role="img"
            aria-label="QR code for collaboration link"
            innerHTML={svg()}
          />
        )}
      </Show>
    </Show>
  );
}
