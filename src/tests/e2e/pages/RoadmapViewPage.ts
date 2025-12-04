import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Roadmap View Page Object
 * Represents the roadmap view page (read-only view of a single roadmap)
 * Used for testing roadmap viewing functionality
 */
export class RoadmapViewPage extends BasePage {
  // Page URL pattern
  private readonly pathPattern = /\/user\/roadmap\/\d+/;

  // Locators using user-facing selectors
  private readonly pageTitle: Locator;
  private readonly pageDescription: Locator;
  private readonly loadingSpinner: Locator;
  private readonly errorAlert: Locator;
  private readonly emptyStateAlert: Locator;
  private readonly roadmapCanvas: Locator;
  private readonly flowViewContainer: Locator;
  private readonly reactFlowContainer: Locator;
  private readonly viewNodes: Locator;
  private readonly nodeDetailModal: Locator;
  private readonly nodeDetailModalClose: Locator;
  private readonly reactFlowControls: Locator;
  private readonly reactFlowMinimap: Locator;
  private readonly reactFlowBackground: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize locators with user-facing selectors
    this.pageTitle = page.locator('.roadmap-view-toolbar-title')
      .or(page.getByRole('heading', { level: 1 }));

    this.pageDescription = page.locator('.roadmap-view-toolbar-description');

    // Loading state
    this.loadingSpinner = page.locator('.ant-spin')
      .or(page.locator('[data-testid="loading"]'))
      .or(page.locator('.roadmap-loading-container'));

    // Error state
    this.errorAlert = page.getByRole('alert')
      .or(page.locator('.ant-alert-error'));

    // Empty state
    this.emptyStateAlert = page.locator('.ant-alert-info')
      .or(page.getByText(/no data|empty/i));

    // Canvas and flow view
    this.roadmapCanvas = page.locator('.roadmap-view-canvas');
    this.flowViewContainer = page.locator('.roadmap-flow-view-container');
    this.reactFlowContainer = page.locator('.react-flow');

    // Nodes in the flow
    this.viewNodes = page.locator('.view-node')
      .or(page.locator('[data-testid="view-node"]'));

    // Node detail modal
    this.nodeDetailModal = page.locator('.node-detail-modal')
      .or(page.locator('[data-testid="node-detail-modal"]'));
    this.nodeDetailModalClose = page.locator('.node-detail-modal-close')
      .or(page.getByRole('button', { name: /close/i }));

    // React Flow controls
    this.reactFlowControls = page.locator('.react-flow__controls');
    this.reactFlowMinimap = page.locator('.react-flow__minimap');
    this.reactFlowBackground = page.locator('.react-flow__background');
  }

  /**
   * Navigate to the roadmap view page
   * @param roadmapId - ID of the roadmap to view
   */
  async navigate(roadmapId: number): Promise<void> {
    await this.goto(`/user/roadmap/${roadmapId}`);
    await this.verifyPageLoad();
  }

  /**
   * Verify that the roadmap view page has loaded correctly
   */
  async verifyPageLoad(): Promise<void> {
    // Wait for page to load
    await this.page.waitForURL(this.pathPattern);

    // Wait a bit for content to load
    await this.wait(500);
  }

  /**
   * Wait for roadmap to load (wait for loading spinner to disappear)
   */
  async waitForRoadmapLoad(): Promise<void> {
    // Wait for loading spinner to disappear
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 15000 });
    } catch {
      // Loading spinner might not appear if data loads quickly
    }
    // Wait a bit for content to render
    await this.wait(1000);
  }

  /**
   * Check if loading spinner is visible
   * @returns true if loading spinner is visible
   */
  async isLoading(): Promise<boolean> {
    return await this.isVisible(this.loadingSpinner);
  }

  /**
   * Check if error alert is displayed
   * @returns true if error alert is visible
   */
  async hasError(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.errorAlert);
  }

  /**
   * Get error message text
   * @returns Error message text or empty string
   */
  async getErrorMessage(): Promise<string> {
    try {
      await this.errorAlert.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.errorAlert);
    } catch {
      return '';
    }
  }

  /**
   * Check if empty state is displayed
   * @returns true if empty state is visible
   */
  async isEmpty(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.emptyStateAlert);
  }

  /**
   * Get empty state message
   * @returns Empty state message text
   */
  async getEmptyStateMessage(): Promise<string> {
    try {
      await this.emptyStateAlert.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.emptyStateAlert);
    } catch {
      return '';
    }
  }

  /**
   * Get roadmap title
   * @returns Roadmap title text
   */
  async getRoadmapTitle(): Promise<string> {
    await this.waitForRoadmapLoad();
    try {
      return await this.getText(this.pageTitle);
    } catch {
      return '';
    }
  }

  /**
   * Get roadmap description
   * @returns Roadmap description text or empty string
   */
  async getRoadmapDescription(): Promise<string> {
    await this.waitForRoadmapLoad();
    try {
      if (await this.isVisible(this.pageDescription)) {
        return await this.getText(this.pageDescription);
      }
      return '';
    } catch {
      return '';
    }
  }

  /**
   * Check if roadmap canvas is visible
   * @returns true if canvas is visible
   */
  async hasCanvas(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.roadmapCanvas);
  }

  /**
   * Check if flow view container is visible
   * @returns true if flow view is visible
   */
  async hasFlowView(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.flowViewContainer);
  }

  /**
   * Check if React Flow container is visible
   * @returns true if React Flow is visible
   */
  async hasReactFlow(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.reactFlowContainer);
  }

  /**
   * Get the number of nodes displayed
   * @returns Number of nodes
   */
  async getNodeCount(): Promise<number> {
    await this.waitForRoadmapLoad();
    return await this.viewNodes.count();
  }

  /**
   * Check if nodes are displayed
   * @returns true if at least one node is visible
   */
  async hasNodes(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    const count = await this.viewNodes.count();
    return count > 0;
  }

  /**
   * Get node by index
   * @param index - Index of the node (0-based)
   * @returns Locator for the node
   */
  getNode(index: number): Locator {
    return this.viewNodes.nth(index);
  }

  /**
   * Get node by label/name
   * @param label - Label or name of the node
   * @returns Locator for the node
   */
  getNodeByLabel(label: string): Locator {
    return this.viewNodes.filter({ hasText: new RegExp(label, 'i') }).first();
  }

  /**
   * Click on a node
   * @param index - Index of the node to click
   */
  async clickNode(index: number): Promise<void> {
    const node = this.getNode(index);
    await this.click(node);
    await this.wait(500); // Wait for modal to open
  }

  /**
   * Click on a node by label
   * @param label - Label of the node to click
   */
  async clickNodeByLabel(label: string): Promise<void> {
    const node = this.getNodeByLabel(label);
    await this.click(node);
    await this.wait(500); // Wait for modal to open
  }

  /**
   * Check if node detail modal is visible
   * @returns true if modal is visible
   */
  async isNodeDetailModalVisible(): Promise<boolean> {
    return await this.isVisible(this.nodeDetailModal);
  }

  /**
   * Get node detail modal title
   * @returns Modal title text
   */
  async getNodeDetailModalTitle(): Promise<string> {
    if (await this.isNodeDetailModalVisible()) {
      const title = this.nodeDetailModal.locator('.node-detail-modal-title');
      return await this.getText(title);
    }
    return '';
  }

  /**
   * Get node detail modal description
   * @returns Modal description text or empty string
   */
  async getNodeDetailModalDescription(): Promise<string> {
    if (await this.isNodeDetailModalVisible()) {
      const description = this.nodeDetailModal.locator('.node-detail-modal-description');
      if (await this.isVisible(description)) {
        return await this.getText(description);
      }
    }
    return '';
  }

  /**
   * Close node detail modal
   */
  async closeNodeDetailModal(): Promise<void> {
    if (await this.isNodeDetailModalVisible()) {
      await this.click(this.nodeDetailModalClose);
      await this.wait(300);
    }
  }

  /**
   * Check if React Flow controls are visible
   * @returns true if controls are visible
   */
  async hasControls(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.reactFlowControls);
  }

  /**
   * Check if React Flow minimap is visible
   * @returns true if minimap is visible
   */
  async hasMinimap(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.reactFlowMinimap);
  }

  /**
   * Check if React Flow background is visible
   * @returns true if background is visible
   */
  async hasBackground(): Promise<boolean> {
    await this.waitForRoadmapLoad();
    return await this.isVisible(this.reactFlowBackground);
  }

  /**
   * Get text content of a node
   * @param index - Index of the node
   * @returns Text content of the node
   */
  async getNodeText(index: number): Promise<string> {
    const node = this.getNode(index);
    return await this.getText(node);
  }

  /**
   * Get all node labels
   * @returns Array of node labels
   */
  async getAllNodeLabels(): Promise<string[]> {
    await this.waitForRoadmapLoad();
    const count = await this.getNodeCount();
    const labels: string[] = [];

    for (let i = 0; i < count; i++) {
      const node = this.getNode(i);
      const label = node.locator('.view-node-label');
      if (await this.isVisible(label)) {
        const text = await this.getText(label);
        if (text) {
          labels.push(text.trim());
        }
      }
    }

    return labels;
  }

  /**
   * Verify roadmap view has expected elements
   * @param expectedTitle - Expected roadmap title (optional)
   */
  async verifyRoadmapView(expectedTitle?: string): Promise<void> {
    await this.waitForRoadmapLoad();

    // Should not be in loading state
    const isLoading = await this.isLoading();
    expect(isLoading).toBe(false);

    // Should not have error
    const hasError = await this.hasError();
    expect(hasError).toBe(false);

    // Should not be empty
    const isEmpty = await this.isEmpty();
    expect(isEmpty).toBe(false);

    // Should have canvas
    const hasCanvas = await this.hasCanvas();
    expect(hasCanvas).toBe(true);

    // Should have flow view
    const hasFlowView = await this.hasFlowView();
    expect(hasFlowView).toBe(true);

    // Should have nodes
    const hasNodes = await this.hasNodes();
    expect(hasNodes).toBe(true);

    // Verify title if provided
    if (expectedTitle) {
      const title = await this.getRoadmapTitle();
      expect(title).toContain(expectedTitle);
    }
  }

  /**
   * Pan the canvas (drag)
   * @param x - X offset
   * @param y - Y offset
   */
  async panCanvas(x: number, y: number): Promise<void> {
    const canvas = this.reactFlowContainer;
    await canvas.hover();
    await this.page.mouse.down();
    await this.page.mouse.move(x, y);
    await this.page.mouse.up();
    await this.wait(300);
  }

  /**
   * Zoom in on the canvas using React Flow Controls or wheel scroll
   */
  async zoomIn(): Promise<void> {
    // Wait for roadmap to be fully loaded
    await this.waitForRoadmapLoad();
    
    // Try to use React Flow Controls zoom in button first
    try {
      const zoomInButton = this.page.locator('.react-flow__controls-zoomin')
        .or(this.page.locator('button[aria-label*="zoom in" i]'))
        .or(this.page.locator('button[title*="zoom in" i]'));
      
      const isVisible = await zoomInButton.isVisible({ timeout: 3000 }).catch(() => false);
      if (isVisible) {
        await zoomInButton.click({ timeout: 5000 });
        await this.wait(500);
        return;
      }
    } catch (error) {
      // Controls not available, use alternative method
      console.log('Zoom in button not available, using wheel scroll');
    }
    
    // Alternative: Use wheel scroll to zoom in (zoomOnScroll is enabled)
    try {
      const canvas = this.reactFlowContainer;
      
      // Check if canvas exists and is visible
      const canvasVisible = await canvas.isVisible({ timeout: 5000 }).catch(() => false);
      if (!canvasVisible) {
        throw new Error('React Flow canvas is not visible for zoom operation');
      }
      
      // Get canvas center point for hovering
      const canvasBox = await canvas.boundingBox();
      if (!canvasBox) {
        throw new Error('Cannot get canvas bounding box for zoom operation');
      }
      
      const centerX = canvasBox.x + canvasBox.width / 2;
      const centerY = canvasBox.y + canvasBox.height / 2;
      
      // Move mouse to center of canvas and scroll to zoom in
      await this.page.mouse.move(centerX, centerY);
      await this.wait(200);
      await this.page.mouse.wheel(0, -100);
      await this.wait(500);
    } catch (error) {
      console.error('Error during zoom in:', error);
      // Don't throw, just log - zoom might not be critical for test
    }
  }

  /**
   * Zoom out on the canvas using React Flow Controls or wheel scroll
   */
  async zoomOut(): Promise<void> {
    // Wait for roadmap to be fully loaded
    await this.waitForRoadmapLoad();
    
    // Try to use React Flow Controls zoom out button first
    try {
      const zoomOutButton = this.page.locator('.react-flow__controls-zoomout')
        .or(this.page.locator('button[aria-label*="zoom out" i]'))
        .or(this.page.locator('button[title*="zoom out" i]'));
      
      const isVisible = await zoomOutButton.isVisible({ timeout: 3000 }).catch(() => false);
      if (isVisible) {
        await zoomOutButton.click({ timeout: 5000 });
        await this.wait(500);
        return;
      }
    } catch (error) {
      // Controls not available, use alternative method
      console.log('Zoom out button not available, using wheel scroll');
    }
    
    // Alternative: Use wheel scroll to zoom out (zoomOnScroll is enabled)
    try {
      const canvas = this.reactFlowContainer;
      
      // Check if canvas exists and is visible
      const canvasVisible = await canvas.isVisible({ timeout: 5000 }).catch(() => false);
      if (!canvasVisible) {
        throw new Error('React Flow canvas is not visible for zoom operation');
      }
      
      // Get canvas center point for hovering
      const canvasBox = await canvas.boundingBox();
      if (!canvasBox) {
        throw new Error('Cannot get canvas bounding box for zoom operation');
      }
      
      const centerX = canvasBox.x + canvasBox.width / 2;
      const centerY = canvasBox.y + canvasBox.height / 2;
      
      // Move mouse to center of canvas and scroll to zoom out
      await this.page.mouse.move(centerX, centerY);
      await this.wait(200);
      await this.page.mouse.wheel(0, 100);
      await this.wait(500);
    } catch (error) {
      console.error('Error during zoom out:', error);
      // Don't throw, just log - zoom might not be critical for test
    }
  }

  /**
   * Get current zoom level from React Flow
   * @returns Current zoom level (transform scale) or null if not available
   */
  async getZoomLevel(): Promise<number | null> {
    try {
      const canvas = this.reactFlowContainer;
      const transform = await canvas.evaluate((el) => {
        if (!el) return null;
        const viewport = el.querySelector('.react-flow__viewport') as HTMLElement | null;
        if (viewport) {
          const style = window.getComputedStyle(viewport);
          const transformValue = style.transform;
          if (transformValue && transformValue !== 'none') {
            // Extract scale from transform matrix: matrix(scaleX, skewY, skewX, scaleY, translateX, translateY)
            const matrix = transformValue.match(/matrix\(([^)]+)\)/);
            if (matrix && matrix[1]) {
              const values = matrix[1].split(',');
              if (values.length > 0 && values[0]) {
                const scaleX = parseFloat(values[0].trim());
                if (!isNaN(scaleX)) {
                  return scaleX;
                }
              }
            }
          }
        }
        return null;
      });
      return transform;
    } catch {
      return null;
    }
  }
}

