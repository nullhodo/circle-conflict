# circle-conflict

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![p5.js](https://img.shields.io/badge/p5.js-1.11-ED225D?style=flat-square&logo=p5dotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?style=flat-square&logo=vite&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-1.9-60A5FA?style=flat-square&logo=biome&logoColor=white)

円形領域の衝突と弦振動を描く作品スタジオ

## 目次

1. [概要](#1-概要)
2. [機能](#2-機能)
3. [仕組み](#3-仕組み)
4. [構造](#4-構造)
5. [実行方法](#5-実行方法)
6. [キーボードショートカット](#6-キーボードショートカット)

## 1. 概要

円形アリーナ内で移動する複数の円が弾性衝突を繰り返し、接触点から多重正弦波として振動しながら消えていく接線エフェクトを生成する作品制作スタジオ

16 種類のビジュアルテーマに加え、パラメータのランダム実行、カラーパレットによる配色上書き、各種印刷風エフェクト、PNG・SVG・MP4 録画出力を備える

## 2. 機能

### 2-1. シミュレーションと意匠

- **16 種類のビジュアルテーマ**
  - 抽象ミニマル (6 種): 月蝕 (デフォルト)・偏心・余白・干渉・均衡・薄膜
  - 造形・幾何 (10 種): 彗星・黒曜・白磁・極光・幾何・羅針・燕尾・硝子・電子・陽炎
- **リアルタイム物理パラメータ**
  - フィールド形状 (`円` / `正方形`) の切り替え
  - 円の数 (`1`〜`10`、初期値 `5`) の増減 (増加時は既存円と重ならない位置へ配置)
  - 半径のゆらぎ (`0.00`〜`1.00`) による円ごとのサイズばらつき調整
  - 衝突時に両端がフェードアウトする多重正弦波の弦振動 ON/OFF
  - 衝突の強さに応じた弦の長さ・振動強度の連動 ON/OFF
  - 円の位置・速度を初期化する再配置操作

### 2-2. スタジオ UI と出力

- 左側グラスモルフィズムパネル (`H` キーで開閉) によるリアルタイム調整
- ランダム実行 (`Space`)、対象パラメータの個別選択、自動ランダム更新、Undo/Redo (`Ctrl+Z` / `Ctrl+Y`)
- プリセットカラーパレットによる配色上書きおよび 4 色個別カラーピッカー調整
- トランジション効果および印刷・質感エフェクト (グレイン、ハーフトーン、ディザリング、ビネット、CMYK 等)
- 高解像度 PNG (2880x2880)、SVG、60fps MP4 動画録画、N ループ自動録画、JSON 設定保存・読込

## 3. 仕組み

`p5.js` の描画バッファ (`createGraphics`) 上で `CircleConflictSimulation` が毎フレーム物理演算とテーマ別 Canvas 2D 描画を行い、その後にポストプロセスエフェクトと画面遷移を重ねて表示する構成。状態管理には `Jotai` を用い、高解像度 PNG・SVG エクスポート時にはライブ状態を破壊せず出力解像度へスケーリングしたスナップショットを描画する

- 言語: TypeScript 5.9
- UI フレームワーク: React 18 / Framer Motion / Lucide React
- 状態管理: Jotai
- 描画エンジン: p5.js 1.11 / p5.js-svg
- スタイリング: TailwindCSS
- 動画録画: WebCodecs + mp4-muxer (60fps H.264 MP4)
- ビルドツール: Vite 6
- パッケージマネージャー: pnpm
- 静的解析・整形: Biome / Knip

## 4. 構造

```text
circle-conflict/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── biome.json
├── README.md
└── src/
    ├── main.tsx
    ├── index.css
    ├── vite-env.d.ts
    │
    ├── types/                            - 型定義
    │   └── sketch.ts                     - テーマ・シミュレーション・パラメータ型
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
    │   ├── recorder.ts                   - WebCodecs / mp4-muxer MP4 録画管理
    │   │
    │   ├── simulation/                   - 円衝突シミュレーション本体
    │   │   ├── arenaRenderer.ts          - テーマ別アリーナ描画
    │   │   ├── mover.ts                  - 移動円エンティティ
    │   │   ├── moverStyleRenderers.ts    - テーマ別の円本体・進行方向モチーフ描画
    │   │   ├── trailRenderer.ts          - テーマ別の軌跡描画
    │   │   ├── tangentEffect.ts          - 多重正弦波の弦振動接線エフェクト
    │   │   ├── physics.ts                - 安全配置生成・円同士/外周衝突解決
    │   │   └── simulation.ts             - 状態保持・リサイズスケーリング・描画制御
    │   │
    │   └── renderers/                    - ポストプロセスおよび画面遷移レンダラー群
    │
    ├── components/                       - React UI コンポーネント
    │   ├── ControlPanel.tsx              - 左側メイン設定パネル
    │   ├── RecordingOverlay.tsx          - 録画中の進捗 HUD
    │   │
    │   ├── drawers/                      - サブドロワー
    │   │   └── RandomTargetsDrawer.tsx   - ランダム化対象の選択パネル
    │   │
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
    │   └── useWheelRangeSlider.ts        - スライダー上のマウスホイール操作対応
    │
    └── utils/                            - 汎用ユーティリティ
        ├── colorUtils.ts                 - RGB/HEX 変換・カスタム配色テーマ合成
        ├── date.ts                       - ファイル名用タイムスタンプ生成
        ├── noiseUtils.ts                 - 決定論的ノイズ関数
        └── randomizerUtils.ts            - 対象フラグに基づくパラメータランダム化
```

## 5. 実行方法

| コマンド | 実行内容 |
| --- | --- |
| `pnpm install` | 依存パッケージのインストール |
| `pnpm dev` | 開発サーバーの起動 |
| `pnpm build` | TypeScript 型チェックと本番ビルド |
| `pnpm check` | Biome による静的解析とフォーマット検証 |
| `pnpm format` | Biome による自動フォーマット |
| `pnpm knip` | 未使用ファイル・エクスポートの検出 |

## 6. キーボードショートカット

| キー | 動作 |
| --- | --- |
| `Space` | 選択された対象パラメータのランダム実行 |
| `H` | 設定パネルの表示・非表示切り替え |
| `U` / `Ctrl+Z` | 直前のパラメータ状態に戻す |
| `Ctrl+Y` / `Ctrl+Shift+Z` | やり直す |
| `R` | MP4 動画録画の開始 |
| `S` | 動画録画の停止・保存 |
| `P` | 高解像度 PNG 画像の保存 |
