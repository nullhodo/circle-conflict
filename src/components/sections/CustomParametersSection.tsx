import { useAtom } from "jotai";
import { ShapesIcon } from "lucide-react";
import type React from "react";
import { sketchParamsAtom } from "../../state/sketchStore";
import type {
  SketchParamValue,
  SketchParameters,
} from "../../types/sketch";

interface Props {
  onParamChange: (
    key: keyof SketchParameters,
    val: SketchParamValue,
  ) => void;
}

/**
 * Example custom parameters section.
 * When building a new p5 project, duplicate or modify this component to add new sliders and controls.
 */
export const CustomParametersSection: React.FC<Props> = ({
  onParamChange,
}) => {
  const [params] = useAtom(sketchParamsAtom);

  return (
    <div className="space-y-3 bg-white/50 backdrop-blur-md p-3.5 rounded-md border border-white/50 shadow-xs">
      <div className="font-bold text-gray-900 flex items-center gap-2 text-xs">
        <ShapesIcon className="w-4 h-4 text-gray-700" />
        スケッチ固有パラメータ (カスタム)
      </div>

      <div className="space-y-2">
        {/* Shape Type */}
        <div className="space-y-1">
          <label
            htmlFor="shape-type-select"
            className="text-[11px] text-gray-600 block font-medium"
          >
            シェイプタイプ
          </label>
          <select
            id="shape-type-select"
            value={params.shapeType}
            onChange={(e) =>
              onParamChange(
                "shapeType",
                e.target.value as SketchParameters["shapeType"],
              )
            }
            className="w-full bg-white/70 hover:bg-white/95 border border-gray-300/80 text-gray-900 rounded p-1.5 text-xs focus:ring-1 focus:ring-gray-900 focus:outline-none cursor-pointer shadow-2xs transition"
          >
            <option value="flower">花型 (Flower)</option>
            <option value="circle">円 (Circle)</option>
            <option value="rect">矩形 (Rect)</option>
            <option value="polygon">正多角形 (Polygon)</option>
            <option value="spiral">螺旋 (Spiral)</option>
          </select>
        </div>

        {/* Shape Count Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-600 font-medium">
            <span>シェイプ配置数</span>
            <span className="text-gray-900">{params.shapeCount}</span>
          </div>
          <input
            type="range"
            min="1"
            max="48"
            step="1"
            value={params.shapeCount}
            onChange={(e) =>
              onParamChange("shapeCount", Number.parseInt(e.target.value))
            }
            className="w-full accent-emerald-600 bg-gray-200 rounded h-1.5 cursor-pointer"
          />
        </div>

        {/* Shape Size Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-600 font-medium">
            <span>基本サイズ</span>
            <span className="text-gray-900">{params.shapeSize}px</span>
          </div>
          <input
            type="range"
            min="10"
            max="180"
            step="2"
            value={params.shapeSize}
            onChange={(e) =>
              onParamChange("shapeSize", Number.parseInt(e.target.value))
            }
            className="w-full accent-emerald-600 bg-gray-200 rounded h-1.5 cursor-pointer"
          />
        </div>

        {/* Shape Complexity Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-600 font-medium">
            <span>複雑度 / パターン数</span>
            <span className="text-gray-900">{params.shapeComplexity}</span>
          </div>
          <input
            type="range"
            min="3"
            max="16"
            step="1"
            value={params.shapeComplexity}
            onChange={(e) =>
              onParamChange(
                "shapeComplexity",
                Number.parseInt(e.target.value),
              )
            }
            className="w-full accent-emerald-600 bg-gray-200 rounded h-1.5 cursor-pointer"
          />
        </div>

        {/* Animation Speed Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-600 font-medium">
            <span>アニメーション速度</span>
            <span className="text-gray-900">{params.animationSpeed}x</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="3.0"
            step="0.1"
            value={params.animationSpeed}
            onChange={(e) =>
              onParamChange(
                "animationSpeed",
                Number.parseFloat(e.target.value),
              )
            }
            className="w-full accent-emerald-600 bg-gray-200 rounded h-1.5 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
