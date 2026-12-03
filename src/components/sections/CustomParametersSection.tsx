import { useAtom } from "jotai";
import {
  CircleIcon,
  RotateCcwIcon,
  ShapesIcon,
  SquareIcon,
} from "lucide-react";
import type React from "react";
import { THEME_META_LIST } from "../../constants/themes";
import { MAX_MOVERS } from "../../core/simulation/physics";
import { sketchParamsAtom } from "../../state/sketchStore";
import type {
  SketchParamValue,
  SketchParameters,
  ThemeStyleId,
} from "../../types/sketch";

interface Props {
  onParamChange: (
    key: keyof SketchParameters,
    val: SketchParamValue,
  ) => void;
  onSelectTheme: (themeStyle: ThemeStyleId) => void;
  onRearrange: () => void;
}

const ABSTRACT_THEMES = THEME_META_LIST.filter(
  (t) => t.group === "abstract",
);
const GEOMETRIC_THEMES = THEME_META_LIST.filter(
  (t) => t.group === "geometric",
);

export const CustomParametersSection: React.FC<Props> = ({
  onParamChange,
  onSelectTheme,
  onRearrange,
}) => {
  const [params] = useAtom(sketchParamsAtom);

  const renderThemeGroup = (
    groupLabel: string,
    items: typeof THEME_META_LIST,
  ) => (
    <div className="space-y-1.5">
      <span className="text-[10px] font-semibold tracking-wider text-gray-500 block">
        {groupLabel}
      </span>
      <fieldset className="grid grid-cols-3 gap-1" aria-label={groupLabel}>
        {items.map((item) => {
          const isSelected = params.themeStyle === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectTheme(item.id)}
              className={`inline-flex items-center gap-1.5 px-2 py-1.5 rounded text-[11px] font-medium transition cursor-pointer border ${
                isSelected
                  ? "bg-gray-900 text-white border-gray-900 shadow-xs"
                  : "bg-white/70 hover:bg-white/95 text-gray-800 border-gray-300/80"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{
                  background: item.swatchStyle,
                  boxShadow: item.ringStyle
                    ? `0 0 0 1px ${item.ringStyle}`
                    : "0 0 0 1px rgba(0, 0, 0, 0.16)",
                }}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </fieldset>
    </div>
  );

  return (
    <div className="space-y-3 bg-white/50 backdrop-blur-md p-3.5 rounded-md border border-white/50 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="font-bold text-gray-900 flex items-center gap-2 text-xs">
          <ShapesIcon className="w-4 h-4 text-gray-700" />
          シミュレーション設定
        </div>
        <button
          type="button"
          onClick={onRearrange}
          title="移動する円の位置と速度を再配置します"
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/75 hover:bg-white text-gray-800 border border-gray-300/80 rounded text-[11px] font-medium transition cursor-pointer shadow-2xs active:scale-95"
        >
          <RotateCcwIcon className="w-3 h-3" />
          再配置
        </button>
      </div>

      <div className="space-y-2.5">
        {renderThemeGroup("抽象ミニマル", ABSTRACT_THEMES)}
        {renderThemeGroup("造形・幾何", GEOMETRIC_THEMES)}
      </div>

      <div className="space-y-2.5 pt-2 border-t border-gray-200/60">
        {/* Arena Shape Selector */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-gray-600 font-medium">
            フィールド形状
          </span>
          <fieldset
            className="grid grid-cols-2 gap-1"
            aria-label="フィールド形状"
          >
            <button
              type="button"
              aria-pressed={params.arenaShape === "circle"}
              onClick={() => onParamChange("arenaShape", "circle")}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer border ${
                params.arenaShape === "circle"
                  ? "bg-gray-900 text-white border-gray-900 shadow-xs"
                  : "bg-white/70 hover:bg-white/95 text-gray-800 border-gray-300/80"
              }`}
            >
              <CircleIcon className="w-3 h-3" />円
            </button>
            <button
              type="button"
              aria-pressed={params.arenaShape === "square"}
              onClick={() => onParamChange("arenaShape", "square")}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer border ${
                params.arenaShape === "square"
                  ? "bg-gray-900 text-white border-gray-900 shadow-xs"
                  : "bg-white/70 hover:bg-white/95 text-gray-800 border-gray-300/80"
              }`}
            >
              <SquareIcon className="w-3 h-3" />
              正方形
            </button>
          </fieldset>
        </div>

        {/* Mover Count Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-600 font-medium">
            <label htmlFor="mover-count-slider">円の数</label>
            <span className="text-gray-900 font-semibold tabular-nums">
              {params.moverCount}
            </span>
          </div>
          <input
            id="mover-count-slider"
            type="range"
            min="1"
            max={MAX_MOVERS}
            step="1"
            value={params.moverCount}
            onChange={(e) =>
              onParamChange(
                "moverCount",
                Number.parseInt(e.target.value, 10),
              )
            }
            className="w-full accent-emerald-600 bg-gray-200 rounded h-1.5 cursor-pointer"
          />
        </div>

        {/* Fluctuation Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-600 font-medium">
            <label htmlFor="fluctuation-slider">半径のゆらぎ</label>
            <span className="text-gray-900 font-semibold tabular-nums">
              {params.fluctuation.toFixed(2)}
            </span>
          </div>
          <input
            id="fluctuation-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={params.fluctuation}
            onChange={(e) =>
              onParamChange(
                "fluctuation",
                Number.parseFloat(e.target.value),
              )
            }
            className="w-full accent-emerald-600 bg-gray-200 rounded h-1.5 cursor-pointer"
          />
        </div>

        {/* String Vibration Toggle */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-gray-700 font-semibold text-xs">
            弦の振動
          </span>
          <label
            className="relative inline-flex items-center cursor-pointer select-none"
            title="衝突時の接線を弦のように震わせます"
          >
            <input
              type="checkbox"
              checked={params.vibrateString}
              aria-label="接線を弦のように震わせる"
              className="sr-only peer"
              onChange={(e) =>
                onParamChange("vibrateString", e.target.checked)
              }
            />
            <div className="w-9 h-5 bg-gray-200/80 border border-gray-300/80 rounded-full peer peer-checked:bg-emerald-600 peer-checked:border-emerald-500 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-transform peer-checked:after:translate-x-4 shadow-2xs" />
          </label>
        </div>

        {/* Impact-Responsive String Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-gray-700 font-semibold text-xs">
            衝突強度に連動
          </span>
          <label
            className="relative inline-flex items-center cursor-pointer select-none"
            title="衝突の強さに応じて弦の長さと振動の強さを変化させます"
          >
            <input
              type="checkbox"
              checked={params.impactResponsiveString}
              aria-label="衝突の強さに応じて弦の長さと振動の強さを変える"
              className="sr-only peer"
              onChange={(e) =>
                onParamChange("impactResponsiveString", e.target.checked)
              }
            />
            <div className="w-9 h-5 bg-gray-200/80 border border-gray-300/80 rounded-full peer peer-checked:bg-emerald-600 peer-checked:border-emerald-500 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-transform peer-checked:after:translate-x-4 shadow-2xs" />
          </label>
        </div>
      </div>
    </div>
  );
};
