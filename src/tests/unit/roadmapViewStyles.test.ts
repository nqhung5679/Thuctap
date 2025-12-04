import { describe, it, expect } from 'vitest';
import { getNodeColors, getNodeSize } from '@/features/roadmap/constants/roadmapViewStyles';
import type { RoadmapFlowNodeKind } from '@/features/roadmap/constants/roadmapViewStyles';
import {
  ROADMAP_NODE_PARENT_BG,
  ROADMAP_NODE_PARENT_TEXT_COLOR,
  ROADMAP_NODE_CHILD_BG,
  ROADMAP_NODE_CHILD_TEXT_COLOR,
  ROADMAP_NODE_PARENT_MIN_WIDTH,
  ROADMAP_NODE_PARENT_MAX_WIDTH,
  ROADMAP_NODE_CHILD_MIN_WIDTH,
  ROADMAP_NODE_CHILD_MAX_WIDTH,
  ROADMAP_NODE_MIN_HEIGHT,
} from '@/features/roadmap/constants/roadmapViewStyles';

describe('roadmapViewStyles - Unit Tests', () => {
  describe('getNodeColors', () => {
    it('should return parent colors for parent kind', () => {
      const result = getNodeColors('parent' as RoadmapFlowNodeKind);

      expect(result).toEqual({
        backgroundColor: ROADMAP_NODE_PARENT_BG,
        textColor: ROADMAP_NODE_PARENT_TEXT_COLOR,
      });
    });

    it('should return child colors for child kind', () => {
      const result = getNodeColors('child' as RoadmapFlowNodeKind);

      expect(result).toEqual({
        backgroundColor: ROADMAP_NODE_CHILD_BG,
        textColor: ROADMAP_NODE_CHILD_TEXT_COLOR,
      });
    });

    it('should return child colors as default for unknown kind', () => {
      const result = getNodeColors('unknown' as any);

      expect(result).toEqual({
        backgroundColor: ROADMAP_NODE_CHILD_BG,
        textColor: ROADMAP_NODE_CHILD_TEXT_COLOR,
      });
    });

    it('should return consistent colors for same kind', () => {
      const result1 = getNodeColors('parent' as RoadmapFlowNodeKind);
      const result2 = getNodeColors('parent' as RoadmapFlowNodeKind);

      expect(result1).toEqual(result2);
    });

    it('should have different colors for parent and child', () => {
      const parentColors = getNodeColors('parent' as RoadmapFlowNodeKind);
      const childColors = getNodeColors('child' as RoadmapFlowNodeKind);

      expect(parentColors.backgroundColor).not.toBe(childColors.backgroundColor);
    });
  });

  describe('getNodeSize', () => {
    it('should return parent size for parent kind', () => {
      const result = getNodeSize('parent' as RoadmapFlowNodeKind);

      expect(result).toEqual({
        minWidth: ROADMAP_NODE_PARENT_MIN_WIDTH,
        maxWidth: ROADMAP_NODE_PARENT_MAX_WIDTH,
        minHeight: ROADMAP_NODE_MIN_HEIGHT,
      });
    });

    it('should return child size for child kind', () => {
      const result = getNodeSize('child' as RoadmapFlowNodeKind);

      expect(result).toEqual({
        minWidth: ROADMAP_NODE_CHILD_MIN_WIDTH,
        maxWidth: ROADMAP_NODE_CHILD_MAX_WIDTH,
        minHeight: ROADMAP_NODE_MIN_HEIGHT,
      });
    });

    it('should return child size as default for unknown kind', () => {
      const result = getNodeSize('unknown' as any);

      expect(result).toEqual({
        minWidth: ROADMAP_NODE_CHILD_MIN_WIDTH,
        maxWidth: ROADMAP_NODE_CHILD_MAX_WIDTH,
        minHeight: ROADMAP_NODE_MIN_HEIGHT,
      });
    });

    it('should return consistent sizes for same kind', () => {
      const result1 = getNodeSize('parent' as RoadmapFlowNodeKind);
      const result2 = getNodeSize('parent' as RoadmapFlowNodeKind);

      expect(result1).toEqual(result2);
    });

    it('should have different sizes for parent and child', () => {
      const parentSize = getNodeSize('parent' as RoadmapFlowNodeKind);
      const childSize = getNodeSize('child' as RoadmapFlowNodeKind);

      expect(parentSize.minWidth).not.toBe(childSize.minWidth);
      expect(parentSize.maxWidth).not.toBe(childSize.maxWidth);
      expect(parentSize.minHeight).toBe(childSize.minHeight);
    });

    it('should have minWidth less than maxWidth for parent', () => {
      const result = getNodeSize('parent' as RoadmapFlowNodeKind);

      expect(result.minWidth).toBeLessThan(result.maxWidth);
    });

    it('should have minWidth less than maxWidth for child', () => {
      const result = getNodeSize('child' as RoadmapFlowNodeKind);

      expect(result.minWidth).toBeLessThan(result.maxWidth);
    });

    it('should have parent width larger than child width', () => {
      const parentSize = getNodeSize('parent' as RoadmapFlowNodeKind);
      const childSize = getNodeSize('child' as RoadmapFlowNodeKind);

      expect(parentSize.minWidth).toBeGreaterThan(childSize.minWidth);
      expect(parentSize.maxWidth).toBeGreaterThan(childSize.maxWidth);
    });
  });
});

