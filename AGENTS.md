# cc-ui: start here

The shared look of the older C&C web apps: the top bar, menu, buttons, forms, lists and colors. cc-app, cc-inventory
and cc-subcontracts each install it, so one change here reaches all three.

## Frozen since 12/19/2026

New screens and the Google apps do **not** use this. They use the shadcn kit, `collab/tasks/google-apps/kit` in the
workspace. Read "Where things live" in the workspace `DESIGN-STANDARD.md` first.

- The only work here is a small fix a person needs now in one of those older apps, in the look that app already has.
- Never a mix: no shadcn in this library, no cc-ui in a Google app.

## Making a fix

1. Start from a fresh `origin/main`. This repo has no `next`, and the main folder is often left on an old branch.
2. Change the shared part, never a copy of it inside an app. Colors and sizes come from `src/tokens.css`.
3. Each part has a story beside it (`Button.tsx`, `Button.stories.tsx`). Change both.
4. Check: `npm test`, `npm run typecheck`, `npm run test:stories`. Run `npm run test:pictures` on the Mac Mini before
   the pull request; GitHub does not run it, because Linux draws the fonts differently.
5. Merging here changes no app. Each app that needs the fix takes the new version and ships by `DEVOPS.md`.

## Map

`src/` parts and tokens, `src/templates/` whole page layouts, `src/menu.ts` the menu every app shows, `gallery/` and
the stories the catalog (`npm run storybook`, port 6106), `README.md` how an app installs it.
