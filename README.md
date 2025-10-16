# SauceDemo E2Eテストスイート

このプロジェクトは、SauceDemoウェブサイト（https://www.saucedemo.com/）に対する包括的なE2Eテストスイートです。Playwrightとページオブジェクトモデルパターンを使用して実装されています。

## 📋 テスト概要

テストプランに基づいて、以下のテストカテゴリを実装しています：

### 🔐 ユーザー認証 (user-authentication.spec.ts)
- 正常ログイン
- 無効な認証情報でのログイン
- ロックされたユーザーでのログイン
- 空のフィールドでのログイン
- 部分的な情報入力でのログイン

### 📦 商品カタログ (product-catalog.spec.ts)
- 商品一覧の表示
- 商品のソート（名前・価格）
- 商品詳細ページへのアクセス
- 商品詳細ページからの戻り

### 🛒 ショッピングカート (shopping-cart.spec.ts)
- 商品のカート追加・削除
- 複数商品の管理
- カートページの表示
- 商品詳細ページからのカート操作

### 💳 チェックアウトフロー (checkout-flow.spec.ts)
- チェックアウト開始
- 配送情報の入力（正常系・異常系）
- 注文確認
- 注文完了
- キャンセル処理

### 🧭 ナビゲーションメニュー (navigation-menu.spec.ts)
- メニューの開閉
- All Itemsリンク
- Aboutリンク
- ログアウト
- アプリケーション状態のリセット

### ⚠️ エラーハンドリング (error-handling.spec.ts)
- ネットワークエラーのシミュレーション
- セッションタイムアウト
- 無効なURLアクセス
- セキュリティ攻撃の試行
- 特殊文字の入力処理

### ⚡ パフォーマンス (performance.spec.ts)
- 大量商品の追加
- ページロード時間の測定
- 連続操作のパフォーマンス
- メモリリークのチェック

### 👁️ ビジュアル (visual.spec.ts)
- 画像表示の確認
- レイアウトの検証
- problem_userでの視覚問題検出
- レスポンシブデザインの確認
- 色とコントラストの確認

### ♿ アクセシビリティ (accessibility.spec.ts)
- キーボードナビゲーション
- スクリーンリーダー互換性
- 色に依存しない情報伝達
- フォーカス管理
- ARIA属性とロール

### 📱 レスポンシブデザイン (responsive-design.spec.ts)
- モバイルビュー（375x667px）
- タブレットビュー（768x1024px）
- デスクトップビュー（1920x1080px）
- 画面向きの変更
- 極端なビューポートサイズ
- ズームレベルの対応

## 🏗️ プロジェクト構造

```
specs/
├── pages/                          # ページオブジェクトクラス
│   ├── LoginPage.ts                # ログインページ
│   ├── InventoryPage.ts            # 商品一覧ページ
│   ├── CartPage.ts                 # カートページ
│   ├── CheckoutStepOnePage.ts      # チェックアウト入力ページ
│   ├── CheckoutStepTwoPage.ts      # チェックアウト確認ページ
│   ├── CheckoutCompletePage.ts     # チェックアウト完了ページ
│   ├── SidebarMenu.ts              # サイドバーメニュー
│   └── ProductDetailPage.ts        # 商品詳細ページ
├── tests/                          # テストファイル
│   ├── user-authentication.spec.ts
│   ├── product-catalog.spec.ts
│   ├── shopping-cart.spec.ts
│   ├── checkout-flow.spec.ts
│   ├── navigation-menu.spec.ts
│   ├── error-handling.spec.ts
│   ├── performance.spec.ts
│   ├── visual.spec.ts
│   ├── accessibility.spec.ts
│   └── responsive-design.spec.ts
└── saucedemo-e2e-test-plan.md      # テストプラン
```

## 🚀 セットアップと実行

### 前提条件
- Node.js (v16以上)
- npm

### インストール
```bash
npm install
npm run test:install
```

### テスト実行

#### すべてのテストを実行
```bash
npm test
```

#### 特定のテストカテゴリを実行
```bash
npm run test:auth          # ユーザー認証
npm run test:catalog       # 商品カタログ
npm run test:cart          # ショッピングカート
npm run test:checkout      # チェックアウトフロー
npm run test:navigation    # ナビゲーション
npm run test:error         # エラーハンドリング
npm run test:performance   # パフォーマンス
npm run test:visual        # ビジュアル
npm run test:accessibility # アクセシビリティ
npm run test:responsive    # レスポンシブデザイン
```

#### スモークテスト（重要な機能のみ）
```bash
npm run test:smoke
```

#### クリティカルパス（主要機能）
```bash
npm run test:critical
```

#### その他のオプション
```bash
npm run test:headed        # ブラウザを表示して実行
npm run test:ui           # PlaywrightのUIモードで実行
npm run test:debug        # デバッグモードで実行
npm run test:report       # テストレポートを表示
```

## 🎯 テスト戦略

### ページオブジェクトモデル
- 各ページをクラスとして定義
- ページの要素と操作をカプセル化
- テストの保守性と再利用性を向上

### テストデータ
- 標準ユーザー: `standard_user` / `secret_sauce`
- パフォーマンス検証: `performance_glitch_user`
- ビジュアル検証: `visual_user`
- 問題検出: `problem_user`
- ロックユーザー: `locked_out_user`

### ブラウザサポート
- Chrome (デスクトップ)
- Firefox (デスクトップ)
- Safari (デスクトップ)
- Chrome (モバイル - Pixel 5)
- Safari (モバイル - iPhone 12)

## 📊 レポート

テスト実行後、以下の形式でレポートが生成されます：
- HTML レポート: `playwright-report/index.html`
- JUnit XML: `test-results/junit.xml`
- JSON: `test-results/results.json`

## 🔧 CI/CD統合

このテストスイートはCI/CD環境で実行できるように設計されています：
- 失敗時のスクリーンショット・動画記録
- 複数のブラウザでの並列実行
- 失敗時のリトライ機能

## 📝 テスト方針

### 包括性
- テストプランの全シナリオを実装
- 正常系・異常系の両方をカバー
- エッジケースも含む

### 品質
- 各テストは独立して実行可能
- 適切な待機処理
- 信頼性の高いロケーター使用

### 保守性
- ページオブジェクトパターンの採用
- 明確なテスト構造
- 詳細なコメント

## 🤝 貢献

テストの追加や改善を行う際は：
1. 対応するページオブジェクトを更新
2. テストプランとの整合性を確認
3. 適切なアサーションを使用
4. エラーハンドリングを含める

## 📜 ライセンス

MIT License