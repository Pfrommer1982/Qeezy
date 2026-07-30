const major = Number.parseInt(process.versions.node.split('.')[0], 10)
const minimum = 22

if (major < minimum) {
  console.error(
    `\nNode.js ${process.versions.node} is too old for this project.\n` +
      `Requires Node.js ${minimum}+ (Supabase @supabase/supabase-js drops Node 20 support).\n\n` +
      `Fix:\n` +
      `  nvm install ${minimum}\n` +
      `  nvm use\n` +
      `  pnpm dev\n`,
  )
  process.exit(1)
}
