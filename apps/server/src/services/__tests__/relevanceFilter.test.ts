import { describe, it, expect } from 'vitest';
import { scoreRelevance, isRelevant } from '../relevanceFilter.js';

const CONSTRUCTION_KEYWORDS = [
    'construction',
    'building',
    'concrete',
    'excavation',
    'framing',
    'roofing',
    'plumbing',
    'electrical',
    'carpentry',
    'demolition',
    'heavy equipment',
    'crane',
];

describe('scoreRelevance', () => {
    it('scores a highly relevant video high', () => {
        const score = scoreRelevance(
            'How to Frame a House — Complete Construction Guide',
            'This video covers framing, roofing, and concrete work for residential construction projects.',
            CONSTRUCTION_KEYWORDS
        );
        expect(score).toBeGreaterThanOrEqual(0.2);
    });

    it('scores an irrelevant video low', () => {
        const score = scoreRelevance(
            'How to Make Chocolate Cake at Home',
            'Easy recipe for a delicious chocolate cake with frosting.',
            CONSTRUCTION_KEYWORDS
        );
        expect(score).toBeLessThan(0.08);
    });

    it('returns 0 for empty keywords', () => {
        expect(scoreRelevance('Any Title', 'Any description', [])).toBe(0);
    });

    it('handles null description gracefully', () => {
        const score = scoreRelevance('Concrete pour time lapse', null, CONSTRUCTION_KEYWORDS);
        expect(score).toBeGreaterThan(0);
    });
});

describe('isRelevant', () => {
    it('returns true for relevant content', () => {
        expect(
            isRelevant(
                'Heavy Equipment Excavation Demo',
                'Watching a massive excavation with construction equipment',
                CONSTRUCTION_KEYWORDS,
                0.08
            )
        ).toBe(true);
    });

    it('returns false for irrelevant content', () => {
        expect(
            isRelevant(
                'Best Cat Videos 2025',
                'Cute cats doing funny things',
                CONSTRUCTION_KEYWORDS,
                0.08
            )
        ).toBe(false);
    });
});
