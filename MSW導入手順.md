# Next.js に MSW を導入する手順

このドキュメントは、Next.js (App Router) プロジェクトに Mock Service Worker (MSW) を導入する手順をまとめたものです。

## 1. 依存ライブラリをインストール

```bash
npm install msw
```

## 2. Service Worker ファイルを生成

```bash
npx msw init public --save
```

このコマンドで以下が自動生成されます：
- `public/mockServiceWorker.js` - ブラウザがインターセプトを行う Service Worker 本体
- `package.json` に `msw.workerDirectory` 設定が追加される

## 3. モックハンドラーを定義

`mocks/handlers.ts` を作成：

```typescript
import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("http://localhost:8080/profile", () => {
    return HttpResponse.json({
      id: "demo-user-001",
      name: "MSW Demo User",
      role: "Frontend Engineer",
      updatedAt: new Date().toISOString(),
    });
  }),
  // 必要に応じてハンドラーを追加
];
```

## 4. ブラウザ向け Worker を設定

`mocks/browser.ts` を作成：

```typescript
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);
```

## 5. クライアント起動時に MSW を初期化

`instrumentation-client.ts` をプロジェクトルートに作成：

```typescript
declare global {
  interface Window {
    __mswReady?: Promise<void>;
  }
}

if (
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_MOCKING !== "disabled"
) {
  window.__mswReady = import("./mocks/browser")
    .then(({ worker }) => worker.start({ onUnhandledRequest: "bypass" }))
    .then(() => {
      console.log("[MSW] Mock Service Worker is ready.");
    })
    .catch((error) => {
      console.error("[MSW] Failed to start worker", error);
    });
}

export {};
```

### 仕組み

- **`instrumentation-client.ts`** は Next.js 16 以降の特別なファイル
- React hydration 前（ブラウザ起動直後）に実行される
- ここで MSW の worker を起動することで、以降のリクエストを全てインターセプト可能にする
- `NEXT_PUBLIC_API_MOCKING=disabled` 環境変数で MSW を無効化できる

## 6. クライアント側でモック API を待機

クライアントコンポーネント（例：`app/page.tsx`）で、MSW の起動を待ってからリクエストを送信：

```typescript
"use client";

import { useCallback, useState } from "react";

async function waitForMockWorker() {
  if (typeof window !== "undefined" && window.__mswReady) {
    await window.__mswReady;
  }
}

export default function Home() {
  const [profile, setProfile] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      await waitForMockWorker();
      const response = await fetch("http://localhost:8080/profile", {
        cache: "no-store",
      });
      const data = await response.json();
      setProfile(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    }
  }, []);

  return (
    <div>
      <button onClick={() => void fetchProfile()}>Fetch Profile</button>
      {profile && <pre>{JSON.stringify(profile, null, 2)}</pre>}
    </div>
  );
}
```

## 7. ESLint 設定を更新（オプション）

生成された `public/mockServiceWorker.js` は編集不可なため、ESLint から除外：

**eslint.config.mjs**
```javascript
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/mockServiceWorker.js",  // 追加
  ]),
]);
```

## 8. 動作確認

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開き、モックデータが表示されることを確認します。

### コンソール確認

ブラウザの開発者ツール（F12）で、以下のメッセージが表示されれば正常：

```
[MSW] Mock Service Worker is ready.
```

## トラブルシューティング

### MSW が起動しない場合

1. **`NODE_ENV=development` で実行されているか確認**
   - `npm run dev` で実行すれば自動的に development モード

2. **`NEXT_PUBLIC_API_MOCKING` が `disabled` になっていないか確認**
   ```bash
   # .env.local を確認
   cat .env.local
   ```

3. **ブラウザコンソールでエラーを確認**
   - 開発者ツール → コンソールタブ

### リクエストがモックされない場合

1. **URL が完全に一致しているか確認**
   - `handlers.ts` の URL と `fetch` の URL が同じである必要がある
   - 例：`http://localhost:8080/profile` 同士

2. **リクエストメソッドが一致しているか確認**
   - `handlers.ts` で `http.get(...)` と定義している場合、`fetch()` も GET リクエスト

3. **`waitForMockWorker()` を必ず呼ぶ**
   - MSW の起動を待たずにリクエストを送ると、モックされません

## よくある追加設定

### POST/PUT/DELETE リクエストもモック

```typescript
// mocks/handlers.ts
export const handlers = [
  http.post("http://localhost:8080/profile", () => {
    return HttpResponse.json({ success: true }, { status: 201 });
  }),

  http.put("http://localhost:8080/profile/:id", () => {
    return HttpResponse.json({ updated: true });
  }),

  http.delete("http://localhost:8080/profile/:id", () => {
    return HttpResponse.json({}, { status: 204 });
  }),
];
```

### エラーレスポンスをモック

```typescript
http.get("http://localhost:8080/error", () => {
  return HttpResponse.json(
    { message: "Server error" },
    { status: 500 }
  );
}),
```

### 遅延を追加

```typescript
import { delay, http, HttpResponse } from "msw";

http.get("http://localhost:8080/slow", async () => {
  await delay(2000); // 2秒待機
  return HttpResponse.json({ data: "slow response" });
}),
```

## 参考リンク

- [MSW 公式ドキュメント](https://mswjs.io/)
- [Next.js instrumentation-client](https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation-client)
