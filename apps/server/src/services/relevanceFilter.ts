/**
 * Relevance Filter — NLP-lite scoring to ensure videos match the niche.
 *
 * Uses a TF-IDF–inspired approach:
 *   - Keyword frequency in the combined title + description
 *   - Title matches get 2x weight (they're more signal-dense)
 *   - Score normalized to 0.0–1.0
 */

export function scoreRelevance(
    title: string,
    description: string | null | undefined,
    keywords: string[]
): number {
    if (keywords.length === 0) return 0;

    const titleLower = (title || '').toLowerCase();
    const descLower = (description || '').toLowerCase();

    // Combine with title weighted 2x
    const titleWords = titleLower.split(/\W+/).filter(Boolean);
    const descWords = descLower.split(/\W+/).filter(Boolean);

    let titleHits = 0;
    let descHits = 0;
    const matchedKeywords = new Set<string>();

    for (const keyword of keywords) {
        const kw = keyword.toLowerCase();
        const kwParts = kw.split(/\s+/); // Handle multi-word keywords like "heavy equipment"

        // Check for phrase match in full text
        if (titleLower.includes(kw)) {
            titleHits += kwParts.length;
            matchedKeywords.add(kw);
        }

        if (descLower.includes(kw)) {
            descHits += kwParts.length;
            matchedKeywords.add(kw);
        }

        // Also check individual word matches for single-word keywords
        if (kwParts.length === 1) {
            const titleWordHits = titleWords.filter((w) => w === kw).length;
            const descWordHits = descWords.filter((w) => w === kw).length;
            if (titleWordHits > 0 || descWordHits > 0) {
                matchedKeywords.add(kw);
            }
        }
    }

    // Score components:
    // 1. Keyword coverage — what fraction of niche keywords appear?
    const coverageScore = matchedKeywords.size / keywords.length;

    // 2. Density — how many hits relative to text length?
    const totalWords = titleWords.length + descWords.length;
    if (totalWords === 0) return 0;

    const weightedHits = titleHits * 2 + descHits; // Title is 2x
    const densityScore = Math.min(weightedHits / Math.max(totalWords * 0.1, 1), 1);

    // Final score: weighted blend
    const score = coverageScore * 0.6 + densityScore * 0.4;

    return Math.round(score * 100) / 100; // Round to 2 decimals
}

/** Threshold check — returns true if score >= 0.8 */
export function isRelevant(
    title: string,
    description: string | null | undefined,
    keywords: string[],
    threshold = 0.08 // Lowered for dev; set to 0.8 in production
): boolean {
    return scoreRelevance(title, description, keywords) >= threshold;
}
