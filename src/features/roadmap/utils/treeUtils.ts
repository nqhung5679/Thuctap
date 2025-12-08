import type { Node, Edge } from '@xyflow/react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'

/**
 * Tính level (cấp độ) của node trong cây
 * Root nodes có level = 0, children có level = 1, ...
 */
export function getNodeLevel(
  nodeId: string,
  nodes: Node<RoadmapFlowNodeData>[],
  edges: Edge[],
  levelMap: Map<string, number> = new Map()
): number {
  // Nếu đã tính rồi, trả về
  if (levelMap.has(nodeId)) {
    return levelMap.get(nodeId)!
  }

  const node = nodes.find((n) => n.id === nodeId)
  if (!node) return 0

  // Kiểm tra parentNodeKey
  const parentNodeKey = node.data.parentNodeKey
  if (parentNodeKey) {
    const parentLevel = getNodeLevel(parentNodeKey, nodes, edges, levelMap)
    const level = parentLevel + 1
    levelMap.set(nodeId, level)
    return level
  }

  // Kiểm tra edges để tìm parent
  const incomingEdges = edges.filter((e) => e.target === nodeId)
  for (const edge of incomingEdges) {
    const edgeData = edge.data as { edgeKind?: string } | undefined
    if (edgeData?.edgeKind === 'parent-child') {
      const parentLevel = getNodeLevel(edge.source, nodes, edges, levelMap)
      const level = parentLevel + 1
      levelMap.set(nodeId, level)
      return level
    }
  }

  // Không tìm thấy parent, đây là root node
  levelMap.set(nodeId, 0)
  return 0
}

/**
 * Tìm tất cả direct children (chỉ 1 cấp) của node
 */
export function getDirectChildren(
  nodeId: string,
  nodes: Node<RoadmapFlowNodeData>[],
  edges: Edge[]
): Set<string> {
  const children = new Set<string>()

  // Method 1: Tìm qua parentNodeKey
  for (const node of nodes) {
    if (node.data.parentNodeKey === nodeId) {
      children.add(node.id)
    }
  }

  // Method 2: Tìm qua edges
  for (const edge of edges) {
    if (edge.source === nodeId) {
      const edgeData = edge.data as { edgeKind?: string } | undefined
      const isParentChild = edgeData?.edgeKind === 'parent-child'
      
      // Nếu là parent-child edge hoặc target có parentNodeKey trỏ đến nodeId
      if (isParentChild) {
        children.add(edge.target)
      } else {
        const targetNode = nodes.find((n) => n.id === edge.target)
        if (targetNode?.data.parentNodeKey === nodeId) {
          children.add(edge.target)
        }
      }
    }
  }

  return children
}

/**
 * Tìm tất cả descendants (đệ quy) của node
 */
export function getAllDescendants(
  nodeId: string,
  nodes: Node<RoadmapFlowNodeData>[],
  edges: Edge[],
  visited: Set<string> = new Set()
): Set<string> {
  if (visited.has(nodeId)) {
    return new Set()
  }

  visited.add(nodeId)
  const descendants = new Set<string>()

  // Lấy direct children
  const directChildren = getDirectChildren(nodeId, nodes, edges)

  for (const childId of directChildren) {
    descendants.add(childId)

    // Đệ quy tìm descendants của child
    const childDescendants = getAllDescendants(childId, nodes, edges, visited)
    childDescendants.forEach((id) => descendants.add(id))
  }

  return descendants
}

/**
 * Kiểm tra node có phải là leaf node (không có con) không
 */
export function isLeafNode(
  nodeId: string,
  nodes: Node<RoadmapFlowNodeData>[],
  edges: Edge[]
): boolean {
  const directChildren = getDirectChildren(nodeId, nodes, edges)
  return directChildren.size === 0
}

/**
 * Kiểm tra node có visible không dựa trên isExpanded của tất cả ancestors
 * Node chỉ visible khi:
 * 1. Tất cả ancestors đều expanded
 * 2. Node chính nó có level hợp lệ (không bị ẩn do level quá sâu)
 * 
 * @param levelMap - Optional map để cache level, nếu không có sẽ tính lại
 */
export function isNodeVisible(
  nodeId: string,
  nodes: Node<RoadmapFlowNodeData>[],
  edges: Edge[],
  expandedMap: Map<string, boolean>,
  levelMap?: Map<string, number>
): boolean {
  const node = nodes.find((n) => n.id === nodeId)
  if (!node) return false

  // Tính level nếu chưa có trong cache
  let nodeLevel: number
  if (levelMap && levelMap.has(nodeId)) {
    nodeLevel = levelMap.get(nodeId)!
  } else {
    const tempLevelMap = levelMap || new Map<string, number>()
    nodeLevel = getNodeLevel(nodeId, nodes, edges, tempLevelMap)
    if (levelMap) {
      levelMap.set(nodeId, nodeLevel)
    }
  }

  // Root nodes (level 0) luôn visible
  if (nodeLevel === 0) {
    return true
  }

  // Tìm parent node
  let parentId: string | null = node.data.parentNodeKey

  // Nếu không có parentNodeKey, tìm qua edges
  if (!parentId) {
    const incomingEdge = edges.find((e) => {
      if (e.target !== nodeId) return false
      const edgeData = e.data as { edgeKind?: string } | undefined
      return edgeData?.edgeKind === 'parent-child'
    })
    if (incomingEdge) {
      parentId = incomingEdge.source
    }
  }

  if (!parentId) {
    return true // Không có parent, là root node
  }

  // Kiểm tra parent có expanded không
  const parentExpanded = expandedMap.get(parentId) ?? false
  if (!parentExpanded) {
    return false // Parent đóng, node này không visible
  }

  // Đệ quy kiểm tra tất cả ancestors
  // Nếu bất kỳ ancestor nào đóng, node này không visible
  return isNodeVisible(parentId, nodes, edges, expandedMap, levelMap)
}

/**
 * Tìm tất cả ancestors của node (từ node đến root)
 */
export function getAncestors(
  nodeId: string,
  nodes: Node<RoadmapFlowNodeData>[],
  edges: Edge[],
  ancestors: string[] = []
): string[] {
  const node = nodes.find((n) => n.id === nodeId)
  if (!node) return ancestors

  let parentId: string | null = node.data.parentNodeKey

  // Nếu không có parentNodeKey, tìm qua edges
  if (!parentId) {
    const incomingEdge = edges.find((e) => {
      if (e.target !== nodeId) return false
      const edgeData = e.data as { edgeKind?: string } | undefined
      return edgeData?.edgeKind === 'parent-child'
    })
    if (incomingEdge) {
      parentId = incomingEdge.source
    }
  }

  if (!parentId) {
    return ancestors // Đã đến root
  }

  ancestors.push(parentId)
  return getAncestors(parentId, nodes, edges, ancestors)
}

