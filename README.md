# circle-conflict

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![p5.js](https://img.shields.io/badge/p5.js-1.11-ED225D?style=flat-square&logo=p5dotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?style=flat-square&logo=vite&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-1.9-60A5FA?style=flat-square&logo=biome&logoColor=white)

円形領域内で複数の円が弾性衝突し、接触点から多重正弦波として振動する接線エフェクトが浮かび上がるジェネラティブアートシミュレーション

## 目次

1. [概要](#概要)
2. [機能](#機能)
3. [構成](#構成)
4. [実行方法](#実行方法)
5. [キーボードショートカット](#キーボードショートカット)

## 概要

`p5-react-template` のグラスモルフィズム UI・出力機能と、16 種類のビジュアルテーマを持つ円形衝突シミュレーションを組み合わせたインタラクティブ作品スタジオ

## 機能

### 1-1. シミュレーションと意匠

- **16 種類のビジュアルテーマ**
  - 抽象ミニマル (6 種): 偏心・月蝕・余白・干渉・均衡・薄膜
  - 造形・幾何 (10 種): 黒曜・白磁・極光・幾何・羅針・燕尾・彗星・硝子・電子・陽炎
- **物理・視覚パラメータ**
  - 円の数 (`1`〜`5`) のリアルタイム増減
  - 半径のゆらぎ (`0.00`〜`1.00`) によるパーリンノイズ変調
  - 衝突時に両端がフェードアウトする多重正弦波の弦振動トグル
  - 円の位置・速度を重なりなく初期化する再配置ボタン

### 1-2. スタジオ UI と出力

- 左側グラスモルフィズムパネル (`H` キーで開閉) による操作
- ランダム実行 (`Space`)、対象パラメータの個別選択、自動ランダム更新、Undo/Redo (`Ctrl+Z` / `Ctrl+Y`)
- プリセットカラーパレットによる配色上書きおよび個別カラーピッカー調整
- トランジション効果および印刷・質感エフェクト (グレイン、ハーフトーン、ディザリング、ビネット、CMYK 等)
- 高解像度 PNG (2880x2880)、SVG、60fps MP4 録画、N ループ自動録画、JSON 設定保存・読込

## 構成

```text
circle-conflict/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── biome.json
└── src/
    ├── main.tsx
    ├── index.css
    ├── types/                            - 型定義
    │   └── sketch.ts                     - シミュレーション・テーマ・パラメータ型
    │
    ├── constants/                        - 定数・プリセット定義
    │   ├── palettes.ts                   - プリセットパレットと初期パラメータ
    │   └── themes.ts                     - 16 種のビジュアルテーマ配色・メタ情報
    │
    ├── state/                            - Jotai 状態管理
    │   └── sketchStore.ts                - パラメータ・履歴・録画状態の atom
    │
    ├── core/                             - 描画・シミュレーション・出力コア
    │   ├── starterSketch.ts              - ライブ描画とスナップショット出力の橋渡し
    │   ├── exporter.ts                   - PNG / SVG / JSON エクスポート
    │   ├── recorder.ts                   - WebCodecs / mp4-muxer MP4 録画
    │   ├── simulation/                   - 円衝突シミュレーション本体
    │   │   ├── arenaRenderer.ts          - テーマ別アリーナ描画
    │   │   ├── mover.ts                  - 移動円クラス
    │   │   ├── moverStyleRenderers.ts    - テーマ別の円本体・進行方向モチーフ描画
    │   │   ├── trailRenderer.ts          - テーマ別の軌跡描画
    │   │   ├── tangentEffect.ts          - 衝突点に発生する多重正弦波接線エフェクト
    │   │   ├── physics.ts                - 初期配置生成・円同士/外周衝突解決
    │   │   └── simulation.ts             - 状態保持・リサイズスケーリング・描画制御
    │   └── renderers/                    - ポストプロセスおよび画面遷移レンダラー群
    │
    ├── components/                       - React UI コンポーネント
    │   ├── ControlPanel.tsx              - 左側メイン設定パネル
    │   ├── RecordingOverlay.tsx          - 録画中の進捗 HUD
    │   ├── drawers/                      - サブドロワー
    │   │   └── RandomTargetsDrawer.tsx   - ランダム化対象の選択パネル
    │   └── sections/                     - パラメータ設定セクション群
    │       ├── CustomParametersSection.tsx - 16 テーマ・円の数・ゆらぎ・弦振動・再配置
    │       ├── ColorPaletteSection.tsx   - パレット選択・配色上書き・グラデーション生成
    │       ├── OperationsSection.tsx     - 自動ランダム更新・Undo/Redo
    │       ├── RenderingStyleSection.tsx - トランジション・質感エフェクト設定
    │       ├── ExportSection.tsx         - 画像・SVG・MP4・JSON 入出力
    │       └── sub/                      - 各エフェクト詳細設定コンポーネント
    │
    ├── hooks/                            - カスタムフック
    │   ├── useKeyboardShortcuts.ts       - グローバルショートカットキー制御
    │   ├── useSketchHandlers.ts          - パラメータ変更・テーマ切替・履歴操作
    │   └── useWheelRangeSlider.ts        - スライダー上のホイール操作対応
    │
    └── utils/                            - 汎用ユーティリティ
        ├── colorUtils.ts                 - RGB/HEX 変換・カスタム配色テーマ合成
        ├── date.ts                       - ファイル名用タイムスタンプ生成
        ├── noiseUtils.ts                 - 決定論的ノイズ関数
        └── randomizerUtils.ts            - 対象フラグに基づくパラメータランダム化
```

## 実行方法

| コマンド | 実行内容 |
| --- | --- |
| `pnpm install` | 依存パッケージのインストール |
| `pnpm dev` | 開発サーバーの起動 |
| `pnpm build` | TypeScript 型チェックと本番ビルド |
| `pnpm check` | Biome による静的解析とフォーマット検証 |
| `pnpm format` | Biome による自動フォーマット |
| `pnpm knip` | 未使用ファイル・エクスポートの検出 |

## キーボードショートカット

| キー | 動作 |
| --- | --- |
| `Space` | 選択された対象パラメータのランダム実行 |
| `H` | 設定パネルの表示・非表示切り替え |
| `U` / `Ctrl+Z` | 直前のパラメータ状態に戻す |
| `Ctrl+Y` / `Ctrl+Shift+Z` | やり直す |
| `R` | MP4 動画録画の開始 |
| `S` | 動画録画の停止・保存 |
| `P` | 高解像度 PNG 画像の保存 |
