# Contributing

Thanks for helping with to-do-list-app.

1. Use Node.js from `.nvmrc` (`nvm use`), then `npm ci`.
2. Create a branch from the default branch.
3. Make your change with tests where it makes sense.
4. Before opening a pull request, run:

   ```bash
   npm run format     # Prettier
   npm run lint       # ESLint
   npm run typecheck  # TypeScript
   npm test           # Vitest
   npm run build
   ```

5. Open a pull request and fill in the template. CI runs the same checks.

Keep commits focused and write messages in the imperative ("Add price table", not "Added").
