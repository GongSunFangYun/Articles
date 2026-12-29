import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'content', 'posts');
const outputDir = join(root, 'public', 'posts');

await mkdir(outputDir, { recursive: true });
const files = (await readdir(sourceDir)).filter((file) => file.endsWith('.md'));
const posts = [];

for (const file of files) {
  const source = await readFile(join(sourceDir, file), 'utf8');
  const frontMatter = source.match(/^---\s*[\r\n]+([\s\S]*?)[\r\n]+---/);
  const values = {};
  for (const line of (frontMatter?.[1] ?? '').split(/\r?\n/)) {
    const match = line.match(/^([\w-]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    const value = rawValue.trim();
    const unquote = (item) => item.trim().replace(/^(\"|')([\s\S]*)\1$/, '$2');
    values[key] = value.startsWith('[')
      ? value.slice(1, -1).split(',').map(unquote).filter(Boolean)
      : unquote(value);
  }
  const slug = basename(file, '.md');
  posts.push({
    slug,
    title: values.title ?? slug,
    description: values.description ?? '',
    date: values.date ?? new Date().toISOString().slice(0, 10),
    tags: Array.isArray(values.tags) ? values.tags : [],
    readTime: values.readTime ?? '5 min read',
    featured: values.featured === 'true',
  });
  await cp(join(sourceDir, file), join(outputDir, file));
}

posts.sort((a, b) => b.date.localeCompare(a.date));
await writeFile(join(outputDir, 'index.json'), `${JSON.stringify(posts, null, 2)}\n`);
console.log(`Generated ${posts.length} post(s).`);
