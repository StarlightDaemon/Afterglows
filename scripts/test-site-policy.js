import assert from 'node:assert/strict';
import { checkPublicEntry, publicRootFiles } from './public-files.js';
import { checkMetadata, productionOrigin, resolveArtifactPath } from './site-links.js';

for (const file of publicRootFiles) checkPublicEntry(file, false);
checkPublicEntry('assets/js', true);
checkPublicEntry('assets/js/script.js', false);
for (const name of ['node_modules', 'Scripts', 'backups', '.git', '_archive']) {
    assert.throws(() => checkPublicEntry('assets/sub/' + name, true), /Reserved/);
}
for (const name of ['AGENTS.md', '.nojekyll', 'debug.log', 'local.key', 'notes.txt~', 'package.json']) {
    assert.throws(() => checkPublicEntry('docs/sub/' + name, false), /Reserved|Unexpected/);
}

const page = 'concepts/index.html';
const image = 'assets/img/afterglows-social-card.jpg';
const files = new Set([page, image]);
const html = `<link rel="canonical" href="${productionOrigin}/concepts/">
    <meta property="og:url" content="${productionOrigin}/concepts/">
    <meta property="og:image" content="${productionOrigin}/${image}">`;
assert.deepEqual(checkMetadata(html, page, files), []);
assert.match(checkMetadata(html.replace('/concepts/', '/retro/'), page, files)[0], /canonical/);
assert.match(checkMetadata(html.replace('og:url', 'og:other'), page, files)[0], /og:url/);
assert.match(checkMetadata(html, page, new Set())[0], /missing assets/);
assert.equal(resolveArtifactPath(productionOrigin + '/concepts/?q=test#main', page), page);
assert.equal(resolveArtifactPath(productionOrigin + '/missing/', page), 'missing/index.html');
assert.equal(resolveArtifactPath('https://example.org/', page), null);
assert.equal(resolveArtifactPath('../' + image, page), image);
console.log('SUCCESS: Pages entry restrictions, internal links and page metadata.');
