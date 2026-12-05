<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- UI text is bilingual via `tx(en, zh)` from `src/lib/i18n.tsx`; language lives in localStorage and is read after hydration (`ready` flag) to avoid SSR mismatches.
- Created games go through the `GameRepository` interface (`src/lib/game-repository.ts`); prototype uses localStorage so a Supabase-backed repo can replace it later (plan: `docs/supabase-architecture.md`).
- Share links encode the whole game in `?d=` (base64url JSON) so sharing works without accounts or a server.
- Pure game rules live in `src/lib/game-logic.ts` and are covered by `src/test/game-logic.test.ts`.
- Brand colors are tokens (peach, sky, lavender, butter, mint + -deep variants) in `src/styles.css`; never hard-code colors.
- Points Wheel (`/play/points`) keeps its in-progress game in localStorage (`playberry.pointswheel`) so scores survive a reload; scoring rules (`applySpin`, `rankPlayers`) live in game-logic.ts with tests.

- Points Wheel owns its illustrated farm stage and editor dialogs; BerryCharacter maps visual-only game moods to the final uploaded pose assets, keeping scoring independent of presentation.
- Points Wheel themes are presentation-only presets selected separately from game editors; scope their CSS tokens to the scene so theme changes never reset scores or affect other games.
- Illustrated wheels use a transparent opening and a stationary frame above the spinner; match spinner geometry to the source image opening so scores cannot cover the rim or pointer.
