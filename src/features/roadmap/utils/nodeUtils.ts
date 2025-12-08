import type { Node, Edge } from '@xyflow/react'

/**
 * Recursively finds all descendant nodes connected to a given node ID.
 * 
 * This function traverses the graph starting from the given node ID,
 * following all outgoing edges to find all downstream nodes (children,
 * grandchildren, etc.).
 * 
 * @param nodeId - The ID of the node to find descendants for
 * @param nodes - Array of all nodes in the flow
 * @param edges - Array of all edges in the flow
 * @param visited - Set of already visited node IDs (used internally for recursion)
 * @returns Set of node IDs that are descendants of the given node
 * 
 * @example
 * ```typescript
 * const descendants = getDescendants('parent-1', allNodes, allEdges)
 * // Returns: Set(['child-1', 'child-2', 'grandchild-1', ...])
 * ```
 */
export function getDescendants(
  nodeId: string,
  nodes: Node[],
  edges: Edge[],
  visited: Set<string> = new Set(),
  includeHidden: boolean = false
): Set<string> {
  // Base case: if we've already visited this node, return empty set to avoid cycles
  if (visited.has(nodeId)) {
    return new Set()
  }

  // Mark current node as visited
  visited.add(nodeId)

  const descendantIds = new Set<string>()

  // Method 1 (PRIORITY): Find children via parentNodeKey field in node data
  // This is the most reliable method as it uses explicit parent-child relationships
  // Look for ALL nodes that have this node as their parent (regardless of position)
  // This method finds children even if they don't have direct edges
  for (const node of nodes) {
    // Skip if we've already visited this node
    if (visited.has(node.id)) continue

    // Check if node has parentNodeKey pointing to current node
    const nodeData = node.data as { parentNodeKey?: string | null }
    if (nodeData?.parentNodeKey === nodeId) {
      // If includeHidden is false, skip hidden nodes
      if (!includeHidden && node.hidden) continue

      // Add this child
      descendantIds.add(node.id)

      // Recursively find descendants of this child
      const childDescendants = getDescendants(
        node.id,
        nodes,
        edges,
        visited,
        includeHidden
      )
      
      // Merge child descendants into our result set
      childDescendants.forEach((id) => descendantIds.add(id))
    }
  }

  // Method 2: Find children via edges where current node is the source (outgoing edges)
  // This handles the normal case: parent -> child
  // Include all outgoing edges to catch all possible children
  const outgoingEdges = edges.filter((edge) => {
    if (edge.source !== nodeId) return false
    // If includeHidden is false, only follow visible edges
    if (!includeHidden && edge.hidden) return false
    return true
  })

  for (const edge of outgoingEdges) {
    const targetNodeId = edge.target

    // Skip if already found via parentNodeKey
    if (descendantIds.has(targetNodeId)) continue
    if (visited.has(targetNodeId)) continue

    // Check if target node exists and is not hidden (unless includeHidden is true)
    const targetNode = nodes.find((n) => n.id === targetNodeId)
    if (!targetNode) continue
    
    // If includeHidden is false, skip hidden nodes
    if (!includeHidden && targetNode.hidden) continue

    // Check if this is a parent-child relationship
    const edgeData = edge.data as { edgeKind?: string } | undefined
    const isParentChild = edgeData?.edgeKind === 'parent-child'
    
    // If it's explicitly a parent-child edge, or if target has this node as parent
    const targetNodeData = targetNode.data as { parentNodeKey?: string | null }
    const isChild = isParentChild || targetNodeData?.parentNodeKey === nodeId

    if (isChild) {
      // Add the direct child
      descendantIds.add(targetNodeId)

      // Recursively find descendants of this child
      const childDescendants = getDescendants(
        targetNodeId,
        nodes,
        edges,
        visited,
        includeHidden
      )
      
      // Merge child descendants into our result set
      childDescendants.forEach((id) => descendantIds.add(id))
    }
  }

  // Method 3: Find children via edges where current node is the target (incoming edges)
  // This handles edge cases where edges might connect children above to parent below
  // Only consider if the edge kind is parent-child
  const incomingEdges = edges.filter((edge) => {
    if (edge.target !== nodeId) return false
    // If includeHidden is false, only follow visible edges
    if (!includeHidden && edge.hidden) return false
    
    // Check if this is a parent-child relationship
    const edgeData = edge.data as { edgeKind?: string } | undefined
    const isParentChild = edgeData?.edgeKind === 'parent-child'
    
    // Only consider if it's a parent-child edge
    return isParentChild
  })

  for (const edge of incomingEdges) {
    const sourceNodeId = edge.source

    // Skip if already found via parentNodeKey or outgoing edges
    if (descendantIds.has(sourceNodeId)) continue

    // Check if source node exists and is not hidden (unless includeHidden is true)
    const sourceNode = nodes.find((n) => n.id === sourceNodeId)
    if (!sourceNode) continue
    
    // If includeHidden is false, skip hidden nodes
    if (!includeHidden && sourceNode.hidden) continue

    // In this case, if edge is child -> parent, source is the child
    // So we add the source as a descendant
    descendantIds.add(sourceNodeId)

    // Recursively find descendants of this child
    const childDescendants = getDescendants(
      sourceNodeId,
      nodes,
      edges,
      visited,
      includeHidden
    )
    
    // Merge child descendants into our result set
    childDescendants.forEach((id) => descendantIds.add(id))
  }

  return descendantIds
}

/**
 * Finds all edges connected to the given set of node IDs.
 * An edge is considered connected if either its source or target is in the node set.
 * 
 * @param nodeIds - Set of node IDs to find connected edges for
 * @param edges - Array of all edges in the flow
 * @returns Set of edge IDs connected to the given nodes
 */
export function getConnectedEdges(
  nodeIds: Set<string>,
  edges: Edge[]
): Set<string> {
  const connectedEdgeIds = new Set<string>()

  for (const edge of edges) {
    // Check if either source or target of the edge is in our node set
    if (nodeIds.has(edge.source) || nodeIds.has(edge.target)) {
      connectedEdgeIds.add(edge.id)
    }
  }

  return connectedEdgeIds
}

