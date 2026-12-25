/** @jsxImportSource solid-js */

import { createMemo, Show } from "solid-js";

import { getShortcutKey } from "../shortcut";

import { createTranslation } from "./createTranslation";
import { solidActionPanel } from "./SolidActionPanel";
import { SolidToolButton } from "./SolidToolButton.solid";
import { styleIcons } from "./styleIcons.solid";

import "./Range.scss";

import type { PanelComponentProps } from "../actions/types";
import type { TranslationKeys } from "../i18n";
import type { Component } from "solid-js";

// Options stay mounted while the selection changes. Replacing the whole list
// would lose keyboard focus and interfere with editing text on the canvas.
type StyleConfig<T extends string | number> = {
  legend?: TranslationKeys;
  extra?: Component<PanelComponentProps>;
  group: string;
  options: {
    value: T;
    label: TranslationKeys;
    icon: keyof typeof styleIcons;
    testId?: string;
  }[];
  value: (props: PanelComponentProps) => T | null;
  onChange?: (props: PanelComponentProps, value: T) => void;
};

function styleView<T extends string | number>(config: StyleConfig<T>) {
  return (props: PanelComponentProps) => {
    const translate = createTranslation();
    const selected = createMemo(() => config.value(props));
    const change = (value: T) => {
      if (config.onChange) {
        config.onChange(props, value);
      } else {
        props.updateData(value);
      }
    };
    return (
      <fieldset>
        {config.legend && <legend>{translate()(config.legend)}</legend>}
        <div class="buttonList">
          {config.options.map((option) => {
            const active = () => selected() === option.value;
            const Icon = styleIcons[option.icon];
            return (
              <label
                classList={{ active: active() }}
                title={translate()(option.label)}
              >
                <input
                  type="radio"
                  name={config.group}
                  aria-label={translate()(option.label)}
                  checked={active()}
                  data-testid={option.testId}
                  onChange={() => change(option.value)}
                />
                <Icon />
              </label>
            );
          })}
          {config.extra && <config.extra {...props} />}
        </div>
      </fieldset>
    );
  };
}

export function stylePanel<T extends string | number>(config: StyleConfig<T>) {
  return solidActionPanel(styleView(config));
}

export function pressurePanel(value: (props: PanelComponentProps) => string) {
  const Options = styleView({
    legend: "labels.pressure",
    group: "strokeOptions.variability",
    options: [
      {
        value: "constant",
        label: "labels.pressure_constant",
        icon: "strokeVariabilityConstantIcon",
      },
      {
        value: "variable",
        label: "labels.pressure_variable",
        icon: "strokeVariabilityVariableIcon",
      },
    ],
    value,
  });
  return solidActionPanel((props) => {
    const translate = createTranslation();
    const variable = () => value(props) === "variable";
    return (
      <Show when={props.data?.cycle} fallback={<Options {...props} />}>
        <SolidToolButton
          label={translate()("labels.pressure")}
          title={translate()("labels.pressure")}
          onClick={() => props.updateData(variable() ? "constant" : "variable")}
        >
          <div class="ToolIcon__icon" aria-hidden="true">
            {variable() ? (
              <styleIcons.strokeVariabilityVariableIcon />
            ) : (
              <styleIcons.strokeVariabilityConstantIcon />
            )}
          </div>
        </SolidToolButton>
      </Show>
    );
  });
}

export function fillPanel(
  read: (props: PanelComponentProps) => {
    value: string | null;
    allElementsZigZag: boolean;
    allHachure: boolean;
  },
) {
  return solidActionPanel((props) => {
    const translate = createTranslation();
    const state = createMemo(() => read(props));
    const zigzag = () => state().allElementsZigZag;
    return (
      <fieldset>
        <legend>{translate()("labels.fill")}</legend>
        <div class="buttonList">
          <button
            type="button"
            data-testid="fill-hachure"
            classList={{ active: zigzag() || state().value === "hachure" }}
            title={`${translate()(zigzag() ? "labels.zigzag" : "labels.hachure")} (${getShortcutKey("Alt-Click")})`}
            onClick={(event) =>
              props.updateData(
                event.altKey && state().allHachure ? "zigzag" : "hachure",
              )
            }
          >
            {zigzag() ? (
              <styleIcons.FillZigZagIcon />
            ) : (
              <styleIcons.FillHachureIcon />
            )}
          </button>
          <button
            type="button"
            data-testid="fill-cross-hatch"
            classList={{ active: state().value === "cross-hatch" }}
            title={translate()("labels.crossHatch")}
            onClick={() => props.updateData("cross-hatch")}
          >
            <styleIcons.FillCrossHatchIcon />
          </button>
          <button
            type="button"
            data-testid="fill-solid"
            classList={{ active: state().value === "solid" }}
            title={translate()("labels.solid")}
            onClick={() => props.updateData("solid")}
          >
            <styleIcons.FillSolidIcon />
          </button>
        </div>
      </fieldset>
    );
  });
}

export function opacityPanel(
  value: (props: PanelComponentProps) => number | null,
) {
  return solidActionPanel((props) => {
    const translate = createTranslation();
    const opacity = createMemo(() => value(props));
    const slider = () => opacity() ?? props.appState.currentItemOpacity;
    return (
      <label class="control-label">
        {translate()("labels.opacity")}
        <div
          class="range-wrapper"
          style={{ "--range-progress": slider() / 100 }}
        >
          <input
            style={{
              "--color-slider-track":
                opacity() === null ? "var(--button-bg)" : undefined,
            }}
            type="range"
            min={0}
            max={100}
            step={10}
            onInput={(event) =>
              props.updateData(event.currentTarget.valueAsNumber)
            }
            value={slider()}
            class="range-input"
            data-testid="opacity"
          />
          <div class="value-bubble">{slider() || null}</div>
          <div class="zero-label">0</div>
        </div>
      </label>
    );
  });
}
