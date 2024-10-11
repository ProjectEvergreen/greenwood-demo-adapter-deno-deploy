const exclude = ['patch.ts'];
const destinationMapper = {
  'rollup.config.js': 'config',
  'serve.js': 'lifecycles'
}

for await (const dirEntry of Deno.readDir('./patches')) {
  const name = dirEntry.name;

  if (!exclude.includes(name)) {
    console.log(`patching... ${name}`);
    const from = new URL(`./${name}`, import.meta.url);
    const to = new URL(`../node_modules/@greenwood/cli/src/${destinationMapper[name]}/${name}`, import.meta.url);

    Deno.copyFile(from, to);
  }
}