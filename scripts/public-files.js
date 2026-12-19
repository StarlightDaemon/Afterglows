import path from 'node:path';

// The live site is an explicit product, not a mirror of the working copy.
export const publicDirectories = [
    '_templates',
    'assets',
    'concepts',
    'docs',
    'matrix_code',
    'retro'
];

export const publicRootFiles = [
    '.nojekyll',
    '404.html',
    'CHANGELOG.md',
    'CNAME',
    'CONTRIBUTING.md',
    'LICENSE',
    'README.md',
    'index.html',
    'robots.txt',
    'sitemap.xml'
];

// Both the source copy and the output walk visit each directory before its children.
const reserved = new Set([
    'agents.md', '_archive', 'node_modules', 'package-lock.json', 'package.json',
    'scripts', 'backups', 'audit-reports', 'logs', 'tmp', 'temp'
]);
const publicExtensions = new Set([
    '.css', '.html', '.jpg', '.js', '.md', '.png', '.svg', '.txt', '.woff2'
]);

export function checkPublicEntry(relative, directory) {
    if (!directory && publicRootFiles.includes(relative)) return;
    const name = path.basename(relative).toLowerCase();
    if (name.startsWith('.') || reserved.has(name)) {
        throw new Error(`Reserved Pages entry: ${relative}`);
    }
    if (!directory && !publicExtensions.has(path.extname(name))) {
        throw new Error(`Unexpected Pages file type: ${relative}`);
    }
}
