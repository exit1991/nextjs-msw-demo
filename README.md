# Next.js + MSW Demo

このプロジェクトは Next.js (App Router) で Mock Service Worker (MSW) を使う最小デモです。

## 何をしているか

- `instrumentation-client.ts` で開発時に MSW worker を起動
- `app/page.tsx` から `http://localhost:8080/profile` を `fetch`
- `mocks/handlers.ts` がそのリクエストをブラウザでモックしてレスポンスを返却

## セットアップ

```bash
npm install
```

## 開発サーバ起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開くと、モックされたプロフィール情報が表示されます。

## モックの ON/OFF

開発時はデフォルトで MSW が有効です。

`.env.local` に次を設定すると無効化できます。

```bash
NEXT_PUBLIC_API_MOCKING=disabled
```

## 主なファイル

- `instrumentation-client.ts`: クライアント起動前に MSW を初期化
- `mocks/browser.ts`: `setupWorker` を作成
- `mocks/handlers.ts`: モック API の定義
- `public/mockServiceWorker.js`: MSW の service worker 本体
