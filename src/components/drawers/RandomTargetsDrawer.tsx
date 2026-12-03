import { AnimatePresence, motion } from "framer-motion";
import { useAtom } from "jotai";
import {
  CheckSquareIcon,
  GridIcon,
  PaintbrushIcon,
  PaletteIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import type React from "react";
import { Fragment } from "react";
import {
  isRandomTargetsModalOpenAtom,
  randomTargetsAtom,
} from "../../state/sketchStore";
import type { RandomTargets } from "../../types/sketch";

interface TargetGroup {
  title: string;
  icon: React.ReactNode;
  items: {
    key: keyof RandomTargets;
    label: string;
    desc: string;
    subGroup?: string;
  }[];
}

export const RandomTargetsDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useAtom(isRandomTargetsModalOpenAtom);
  const [randomTargets, setRandomTargets] = useAtom(randomTargetsAtom);

  const toggleTarget = (key: keyof RandomTargets) => {
    setRandomTargets((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const selectAll = (enable: boolean) => {
    setRandomTargets({
      canvasAspectRatio: enable,
      canvasPadding: enable,
      palette: enable,
      paletteShuffle: enable,
      shapeCount: enable,
      shapeSize: enable,
      shapeComplexity: enable,
      shapeType: enable,
      randomSeed: enable,
      transitionType: enable,
      grain: enable,
      riso: enable,
      halftone: enable,
      dithering: enable,
      inkBleed: enable,
      paperTexture: enable,
      cmyk: enable,
      vignette: enable,
      peripheralBlur: enable,
    });
  };

  const selectGroup = (keys: (keyof RandomTargets)[], enable: boolean) => {
    setRandomTargets((prev) => {
      const next = { ...prev };
      for (const k of keys) {
        next[k] = enable;
      }
      return next;
    });
  };

  const targetGroups: TargetGroup[] = [
    {
      title: "キャンバス & 基本設定",
      icon: <GridIcon className="w-3.5 h-3.5" />,
      items: [
        {
          key: "canvasAspectRatio",
          label: "描画領域の上下比率 (縦横比)",
          desc: "アスペクト比 (0.5〜2.0) のランダム変更",
        },
        {
          key: "canvasPadding",
          label: "キャンバス外周マージン率",
          desc: "描画エリアの外周余白",
        },
        {
          key: "randomSeed",
          label: "ランダムシード値",
          desc: "プロシージャル生成の乱数シード",
        },
      ],
    },
    {
      title: "カラーパレット & テーマ",
      icon: <PaletteIcon className="w-3.5 h-3.5" />,
      items: [
        {
          key: "palette",
          label: "カラーパレット選定",
          desc: "プリセット配色からのランダム選定",
        },
        {
          key: "paletteShuffle",
          label: "パレット内の配色シャッフル",
          desc: "選択中パレットの背景・描画色の入れ替え",
        },
      ],
    },
    {
      title: "描画スタイル & 構造",
      icon: <PaintbrushIcon className="w-3.5 h-3.5" />,
      items: [
        {
          key: "shapeType",
          label: "シェイプタイプ",
          desc: "円、矩形、多角形、花型、スパイラル等の形状",
        },
        {
          key: "shapeCount",
          label: "描画オブジェクト数",
          desc: "画面内に配置する要素の数",
        },
        {
          key: "shapeSize",
          label: "シェイプサイズ",
          desc: "基本オブジェクトの描画スケール",
        },
        {
          key: "shapeComplexity",
          label: "シェイプ複雑度 / 花弁数",
          desc: "多角形の頂点数や花のパターン数",
        },
        {
          key: "transitionType",
          label: "切り替えアニメーション",
          desc: "トランジション (クロスフェード/スライド/ズーム/ワイプ) の変更",
        },
        {
          key: "grain",
          label: "グレイン",
          desc: "グレイン質感ON/OFFと強度の変更",
          subGroup: "エフェクト",
        },
        {
          key: "halftone",
          label: "ハーフトーン",
          desc: "ドットスクリーンのON/OFFとサイズ",
          subGroup: "エフェクト",
        },
        {
          key: "dithering",
          label: "ディザリング",
          desc: "レトロゲーム風ディザリング階調のON/OFF",
          subGroup: "エフェクト",
        },
        {
          key: "vignette",
          label: "ビネット",
          desc: "四隅の減光ON/OFFと強度の変更",
          subGroup: "エフェクト",
        },
        {
          key: "peripheralBlur",
          label: "周辺ぼかし",
          desc: "中心クリア・周辺ぼかしのON/OFFと強度の変更",
          subGroup: "エフェクト",
        },
        {
          key: "cmyk",
          label: "開発途中：CMYK印刷",
          desc: "4色分解・独立版ズレ係数と乗算重ね刷りのON/OFF",
          subGroup: "エフェクト (開発途中)",
        },
        {
          key: "riso",
          label: "開発途中：リソグラフ風印刷 (Risograph)",
          desc: "色版ズレと乗算インクカスレノイズのON/OFF",
          subGroup: "エフェクト (開発途中)",
        },
        {
          key: "inkBleed",
          label: "開発途中：インク染み・滲み",
          desc: "輪郭のノイズ滲み・浸透ディスプレイスメントのON/OFF",
          subGroup: "エフェクト (開発途中)",
        },
        {
          key: "paperTexture",
          label: "開発途中：和紙の質感",
          desc: "和紙の凸凹感と陰影のON/OFF",
          subGroup: "エフェクト (開発途中)",
        },
      ],
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: -20, opacity: 0, scale: 0.96 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          exit={{ x: -20, opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          className="w-80 h-full bg-white/65 backdrop-blur-xl border border-white/50 rounded-md shadow-2xl flex flex-col text-gray-900 overflow-hidden pointer-events-auto"
        >
          {/* Header */}
          <div className="p-3.5 border-b border-gray-200/50 flex items-center justify-between bg-white/40 backdrop-blur-md">
            <div className="flex items-center gap-2 font-bold text-xs text-gray-900">
              <SlidersHorizontalIcon className="w-4 h-4 text-gray-700" />
              ランダム対象の選択
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-900 p-1 rounded hover:bg-gray-200/50 transition cursor-pointer"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-3.5 space-y-3.5 overflow-y-auto custom-scrollbar text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200/50">
              <span className="text-gray-600 text-[11px] font-semibold">
                一括操作
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => selectAll(true)}
                  className="px-2 py-0.5 bg-white/70 border border-gray-300/80 hover:bg-white/95 text-gray-800 rounded text-[11px] font-medium transition cursor-pointer shadow-xs"
                >
                  全選択
                </button>
                <button
                  type="button"
                  onClick={() => selectAll(false)}
                  className="px-2 py-0.5 bg-white/70 border border-gray-300/80 hover:bg-white/95 text-gray-600 rounded text-[11px] font-medium transition cursor-pointer shadow-xs"
                >
                  全解除
                </button>
              </div>
            </div>

            {/* Groups */}
            <div className="space-y-3">
              {targetGroups.map((group) => {
                const groupKeys = group.items.map((i) => i.key);
                const allSelected = groupKeys.every(
                  (k) => randomTargets[k],
                );

                return (
                  <div
                    key={group.title}
                    className="bg-white/50 backdrop-blur-md p-3 rounded-md border border-white/50 space-y-2 shadow-xs"
                  >
                    <div className="font-bold text-gray-900 text-xs flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        {group.icon}
                        {group.title}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          selectGroup(groupKeys, !allSelected)
                        }
                        className="text-[10px] text-gray-600 hover:text-gray-900 font-medium transition cursor-pointer"
                      >
                        {allSelected ? "解除" : "全選択"}
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {group.items.map(
                        ({ key, label, desc, subGroup }, idx) => {
                          const isChecked = randomTargets[key];
                          const showSubHeader =
                            subGroup &&
                            (idx === 0 ||
                              group.items[idx - 1].subGroup !== subGroup);

                          return (
                            <Fragment key={key}>
                              {showSubHeader && (
                                <div className="pt-1.5 pb-0.5 px-1 font-semibold text-[11px] text-gray-800 flex items-center gap-1.5 border-t border-gray-200/60 mt-2">
                                  <SparklesIcon className="w-3 h-3 text-gray-700" />
                                  {subGroup}
                                </div>
                              )}
                              <label
                                className={`flex items-start gap-2.5 p-2 rounded border transition cursor-pointer select-none ${
                                  isChecked
                                    ? "bg-white/90 border-gray-400 text-gray-900 shadow-inner ring-1 ring-gray-400/20"
                                    : "bg-white/60 border-gray-200/70 text-gray-600 hover:bg-white/80"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleTarget(key)}
                                  className="sr-only"
                                />
                                <div
                                  className={`w-3.5 h-3.5 mt-0.5 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${
                                    isChecked
                                      ? "bg-gray-900 border-gray-900 text-white"
                                      : "border-gray-300 bg-white"
                                  }`}
                                >
                                  {isChecked && (
                                    <CheckSquareIcon className="w-2.5 h-2.5" />
                                  )}
                                </div>
                                <div>
                                  <div className="font-semibold text-[11px]">
                                    {label}
                                  </div>
                                  <div className="text-[9.5px] text-gray-500 leading-tight">
                                    {desc}
                                  </div>
                                </div>
                              </label>
                            </Fragment>
                          );
                        },
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200/50 bg-white/40 backdrop-blur-md flex justify-end">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="bg-gray-900/90 hover:bg-gray-900 text-white px-4 py-1.5 rounded font-medium text-xs transition cursor-pointer shadow-xs"
            >
              閉じる
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
