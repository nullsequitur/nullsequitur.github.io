/**
 * Declarative multi-family theme configuration for nullsequitur.com.
 *
 * Examples:
 *   themes: [{ albedo: 'all' }]
 *   themes: [{ albedo: ['penumbra', 'corona'] }]
 *   themes: [{ catppuccin: 'all' }]
 *   themes: [{ albedo: ['umbra', 'penumbra'] }, { catppuccin: ['latte'] }]
 */
export const THEME_CONFIG = {
    themes: [
        { albedo: 'all' }
    ]
};

export const THEME_CATALOG = {
    albedo: [
        { id: 'albedo-umbra', family: 'albedo', familyLabel: 'Albedo', slug: 'umbra', label: 'Umbra', mode: 'dark', base: '#171723', accent: '#A98AE1' },
        { id: 'albedo-penumbra', family: 'albedo', familyLabel: 'Albedo', slug: 'penumbra', label: 'Penumbra', mode: 'dark', base: '#222231', accent: '#AF92E5' },
        { id: 'albedo-antumbra', family: 'albedo', familyLabel: 'Albedo', slug: 'antumbra', label: 'Antumbra', mode: 'light', base: '#FBF8EF', accent: '#59318F' },
        { id: 'albedo-corona', family: 'albedo', familyLabel: 'Albedo', slug: 'corona', label: 'Corona', mode: 'light', base: '#FEFDFA', accent: '#562E8B' }
    ],
    catppuccin: [
        { id: 'catppuccin-mocha', family: 'catppuccin', familyLabel: 'Catppuccin', slug: 'mocha', label: 'Mocha', mode: 'dark', base: '#1E1E2E', accent: '#89B4FA' },
        { id: 'catppuccin-macchiato', family: 'catppuccin', familyLabel: 'Catppuccin', slug: 'macchiato', label: 'Macchiato', mode: 'dark', base: '#24273A', accent: '#8AADF4' },
        { id: 'catppuccin-frappe', family: 'catppuccin', familyLabel: 'Catppuccin', slug: 'frappe', label: 'Frappé', mode: 'dark', base: '#303446', accent: '#8CAAEE' },
        { id: 'catppuccin-latte', family: 'catppuccin', familyLabel: 'Catppuccin', slug: 'latte', label: 'Latte', mode: 'light', base: '#EFF1F5', accent: '#1E66F5' }
    ]
};

export const LEGACY_THEME_ALIASES = {
    mocha: 'catppuccin-mocha',
    macchiato: 'catppuccin-macchiato',
    frappe: 'catppuccin-frappe',
    latte: 'catppuccin-latte',
    umbra: 'albedo-umbra',
    penumbra: 'albedo-penumbra',
    antumbra: 'albedo-antumbra',
    corona: 'albedo-corona'
};

export function resolveEnabledThemes(config = THEME_CONFIG) {
    const entries = Array.isArray(config?.themes) ? config.themes : [{ albedo: 'all' }];
    const resolved = [];
    const seen = new Set();

    for (const entry of entries) {
        if (typeof entry === 'string') {
            const [family, slug] = entry.includes('/') ? entry.split('/') : entry.split('-');
            const list = THEME_CATALOG[family] || [];
            const match = list.find((item) => item.slug === slug || item.id === entry);
            if (match && !seen.has(match.id)) {
                seen.add(match.id);
                resolved.push(match);
            }
            continue;
        }
        if (entry && typeof entry === 'object') {
            for (const [family, spec] of Object.entries(entry)) {
                const list = THEME_CATALOG[family];
                if (!list) continue;
                const wanted = spec === 'all' ? list : list.filter((item) => Array.isArray(spec) && spec.includes(item.slug));
                for (const item of wanted) {
                    if (!seen.has(item.id)) {
                        seen.add(item.id);
                        resolved.push(item);
                    }
                }
            }
        }
    }

    if (resolved.length === 0) {
        return [...THEME_CATALOG.albedo];
    }

    const families = new Set(resolved.map((item) => item.family));
    const mixedFamilies = families.size > 1;
    return resolved.map((item) => ({
        ...item,
        displayName: mixedFamilies ? `${item.familyLabel} · ${item.label}` : item.label
    }));
}
