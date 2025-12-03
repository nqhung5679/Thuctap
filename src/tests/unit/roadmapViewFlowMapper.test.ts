import { describe, it, expect } from 'vitest';
import { mapApiRoadmapToFlowModel } from '@/features/roadmap/mappers/roadmapViewFlowMapper';
import type { RoadmapViewApiData, RoadmapViewApiNode, RoadmapViewApiEdge } from '@/features/roadmap/types';
import {
  ROADMAP_NODE_TYPE_VIEW,
  ROADMAP_EDGE_TYPE_SMOOTHSTEP,
  ROADMAP_NODE_KIND_PARENT,
  ROADMAP_NODE_KIND_CHILD,
  ROADMAP_EDGE_KIND_SAME_LEVEL,
  ROADMAP_EDGE_KIND_PARENT_CHILD,
  ROADMAP_EDGE_COLOR,
  ROADMAP_EDGE_DASHARRAY_PARENT_CHILD,
} from '@/features/roadmap/constants/roadmapViewStyles';

describe('roadmapViewFlowMapper - Unit Tests', () => {
  const createMockApiNode = (overrides?: Partial<RoadmapViewApiNode>): RoadmapViewApiNode => ({
    node_key: 'node-1',
    name: 'Test Node',
    description: 'Test Description',
    node_type: 'default',
    position_x: 100,
    position_y: 200,
    parent_node_key: null,
    data_json: null,
    ...overrides,
  });

  const createMockApiEdge = (overrides?: Partial<RoadmapViewApiEdge>): RoadmapViewApiEdge => ({
    edge_key: 'edge-1',
    source_node_key: 'node-1',
    target_node_key: 'node-2',
    source_handle: null,
    target_handle: null,
    edge_type: 'default',
    data_json: null,
    ...overrides,
  });

  const createMockApiData = (overrides?: Partial<RoadmapViewApiData>): RoadmapViewApiData => ({
    id: 1,
    name: 'Test Roadmap',
    description: 'Test Description',
    nodes: [],
    edges: [],
    ...overrides,
  });

  describe('mapApiRoadmapToFlowModel', () => {
    it('should map empty roadmap correctly', () => {
      const apiData = createMockApiData({
        nodes: [],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes).toEqual([]);
      expect(result.edges).toEqual([]);
    });

    it('should map nodes correctly', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            name: 'Node 1',
            description: 'Description 1',
            node_type: 'default',
            position_x: 100,
            position_y: 200,
            parent_node_key: null,
            data_json: null,
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes).toHaveLength(1);
      expect(result.nodes[0]).toMatchObject({
        id: 'node-1',
        position: { x: 100, y: 200 },
        type: ROADMAP_NODE_TYPE_VIEW,
        data: {
          label: 'Node 1',
          name: 'Node 1',
          description: 'Description 1',
          nodeType: 'default',
          nodeKind: ROADMAP_NODE_KIND_CHILD,
          parentNodeKey: null,
          rawDataJson: null,
        },
      });
    });

    it('should map parent nodes correctly', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            name: 'Parent Node',
            node_type: 'parent',
            parent_node_key: null,
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes).toHaveLength(1);
      expect(result.nodes[0]!.data.nodeKind).toBe(ROADMAP_NODE_KIND_PARENT);
    });

    it('should map child nodes correctly', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            name: 'Child Node',
            node_type: 'child',
            parent_node_key: 'parent-1',
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes[0]!.data.nodeKind).toBe(ROADMAP_NODE_KIND_CHILD);
      expect(result.nodes[0]!.data.parentNodeKey).toBe('parent-1');
    });

    it('should handle node_type case insensitivity', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            node_type: 'PARENT',
          }),
          createMockApiNode({
            node_key: 'node-2',
            node_type: '  parent  ',
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes[0]!.data.nodeKind).toBe(ROADMAP_NODE_KIND_PARENT);
      expect(result.nodes[1]!.data.nodeKind).toBe(ROADMAP_NODE_KIND_PARENT);
    });

    it('should map nodes with data_json correctly', () => {
      const dataJson = { level: 1, resources: ['resource1'] };
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            data_json: dataJson,
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes[0]!.data.rawDataJson).toEqual(dataJson);
    });

    it('should handle null data_json', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            data_json: null,
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes[0]!.data.rawDataJson).toBeNull();
    });

    it('should handle undefined node_type', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            node_type: undefined as any,
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes).toHaveLength(1);
      expect(result.nodes[0]!.data.nodeKind).toBe(ROADMAP_NODE_KIND_CHILD);
    });

    it('should map edges correctly', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1', node_type: 'child' }),
          createMockApiNode({ node_key: 'node-2', node_type: 'child' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            edge_type: 'default',
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges).toHaveLength(1);
      expect(result.edges[0]).toMatchObject({
        id: 'edge-1',
        source: 'node-1',
        target: 'node-2',
        type: ROADMAP_EDGE_TYPE_SMOOTHSTEP,
        style: {
          stroke: ROADMAP_EDGE_COLOR,
        },
        data: {
          edgeType: 'default',
          edgeKind: ROADMAP_EDGE_KIND_SAME_LEVEL,
          rawDataJson: null,
        },
      });
    });

    it('should map parent-child edges with dasharray style', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1', node_type: 'parent' }),
          createMockApiNode({ node_key: 'node-2', node_type: 'child' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges[0]!.style).toMatchObject({
        stroke: ROADMAP_EDGE_COLOR,
        strokeDasharray: ROADMAP_EDGE_DASHARRAY_PARENT_CHILD,
      });
      expect(result.edges[0]!.data!.edgeKind).toBe(ROADMAP_EDGE_KIND_PARENT_CHILD);
    });

    it('should map same-level edges without dasharray', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1', node_type: 'child' }),
          createMockApiNode({ node_key: 'node-2', node_type: 'child' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges[0]!.style).not.toHaveProperty('strokeDasharray');
      expect(result.edges[0]!.data!.edgeKind).toBe(ROADMAP_EDGE_KIND_SAME_LEVEL);
    });

    it('should map edges with data_json correctly', () => {
      const edgeDataJson = { animated: true, label: 'Connection' };
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1' }),
          createMockApiNode({ node_key: 'node-2' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            data_json: edgeDataJson,
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges[0]!.data!.rawDataJson).toEqual(edgeDataJson);
    });

    it('should handle edges with null data_json', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1' }),
          createMockApiNode({ node_key: 'node-2' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            data_json: null,
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges[0]!.data!.rawDataJson).toBeNull();
    });

    it('should handle edges with undefined edge_type', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1' }),
          createMockApiNode({ node_key: 'node-2' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            edge_type: undefined as any,
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges[0]!.data!.edgeType).toBe(ROADMAP_EDGE_TYPE_SMOOTHSTEP);
    });

    it('should map complex roadmap with multiple nodes and edges', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'parent-1',
            name: 'Parent 1',
            node_type: 'parent',
            position_x: 0,
            position_y: 0,
          }),
          createMockApiNode({
            node_key: 'child-1',
            name: 'Child 1',
            node_type: 'child',
            parent_node_key: 'parent-1',
            position_x: 100,
            position_y: 100,
          }),
          createMockApiNode({
            node_key: 'child-2',
            name: 'Child 2',
            node_type: 'child',
            parent_node_key: 'parent-1',
            position_x: 200,
            position_y: 100,
          }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'parent-1',
            target_node_key: 'child-1',
          }),
          createMockApiEdge({
            edge_key: 'edge-2',
            source_node_key: 'parent-1',
            target_node_key: 'child-2',
          }),
          createMockApiEdge({
            edge_key: 'edge-3',
            source_node_key: 'child-1',
            target_node_key: 'child-2',
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes).toHaveLength(3);
      expect(result.edges).toHaveLength(3);

      const parentChildEdges = result.edges.filter(
        (e) => e.data?.edgeKind === ROADMAP_EDGE_KIND_PARENT_CHILD
      );
      expect(parentChildEdges).toHaveLength(2);
      parentChildEdges.forEach((edge) => {
        expect(edge.style).toHaveProperty('strokeDasharray');
      });

      const sameLevelEdge = result.edges.find(
        (e) => e.data?.edgeKind === ROADMAP_EDGE_KIND_SAME_LEVEL
      );
      expect(sameLevelEdge).toBeDefined();
      expect(sameLevelEdge?.style).not.toHaveProperty('strokeDasharray');
    });

    it('should handle edges with missing node keys in nodeKindByKey map', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({ node_key: 'node-1' }),
        ],
        edges: [
          createMockApiEdge({
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'missing-node',
          }),
        ],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.edges[0]!.data!.edgeKind).toBe(ROADMAP_EDGE_KIND_SAME_LEVEL);
    });

    it('should preserve node positions correctly', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            position_x: 123.45,
            position_y: 678.90,
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes[0]!.position).toEqual({ x: 123.45, y: 678.90 });
    });

    it('should handle nodes with empty string node_type', () => {
      const apiData = createMockApiData({
        nodes: [
          createMockApiNode({
            node_key: 'node-1',
            node_type: '',
          }),
        ],
        edges: [],
      });

      const result = mapApiRoadmapToFlowModel(apiData);

      expect(result.nodes[0]!.data.nodeKind).toBe(ROADMAP_NODE_KIND_CHILD);
    });
  });
});

