import path from 'node:path';

export const productionOrigin = 'https://afterglows.starlightdaemon.dev';

export function attribute(tag, name) {
    const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
    return match ? (match[1] ?? match[2]) : null;
}

export function resolveArtifactPath(rawValue, htmlFile) {
    let value = rawValue.split('#')[0].split('?')[0];
    if (!value) return null;
    if (/^(?:[a-z]+:)?\/\//i.test(value)) {
        const url = new URL(value, productionOrigin);
        if (url.origin !== productionOrigin) return null;
        value = url.pathname;
    }
    if (/^(?:mailto|tel|data):/i.test(value)) return null;

    const decoded = decodeURIComponent(value);
    const relative = decoded.startsWith('/')
        ? decoded.slice(1)
        : path.posix.join(path.posix.dirname(htmlFile), decoded);
    const normalized = path.posix.normalize(relative);
    if (normalized.startsWith('../')) return '__OUTSIDE_ARTIFACT__';
    if (!normalized || decoded.endsWith('/')) return path.posix.join(normalized, 'index.html');
    return normalized;
}

export function checkMetadata(html, relative, files) {
    const expected = productionOrigin + '/' + relative.replace(/(^|\/)index\.html$/, '$1');
    const image = 'assets/img/afterglows-social-card.jpg';
    const errors = [];
    for (const [selector, key, attr, target] of [
        ['link', 'canonical', 'href', expected],
        ['meta', 'og:url', 'content', expected],
        ['meta', 'og:image', 'content', productionOrigin + '/' + image],
    ]) {
        const tags = (html.match(/<(?:link|meta)\b[^>]*>/gi) ?? []).filter(tag =>
            tag.toLowerCase().startsWith('<' + selector) &&
            attribute(tag, selector === 'link' ? 'rel' : 'property') === key);
        if (tags.length !== 1 || attribute(tags[0], attr) !== target) {
            errors.push(`${relative}: expected one ${key} pointing to ${target}`);
        }
    }
    if (!files.has(image)) errors.push(`${relative}: missing ${image}`);
    return errors;
}
