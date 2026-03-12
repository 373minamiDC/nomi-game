# セットアップガイド

## 1. Supabase プロジェクト作成

1. https://supabase.com でアカウント作成
2. 新しいプロジェクトを作成
3. SQL Editorで `docs/supabase-schema.sql` を実行

## 2. 環境変数設定

`.env.local` を作成:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Settings > API からURL と anon key をコピー。

## 3. ローカル起動

```bash
npm install
npm run dev
```

http://localhost:3000 でアクセス。

## 4. Vercelデプロイ

1. GitHubにpush
2. Vercelでインポート
3. 環境変数を設定
4. デプロイ
