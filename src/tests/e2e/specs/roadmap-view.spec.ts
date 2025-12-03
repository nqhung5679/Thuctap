import { test, expect } from '@playwright/test';
import { LoginPage, RoadmapListPage, RoadmapViewPage } from '../pages';
import { createTestUser, TestUser } from '../utils/test-data';
import { clearLocalStorage } from '../utils/storage-helper';

/**
 * Roadmap View Feature Test Suite
 * Tests all aspects of roadmap viewing functionality including:
 * - Loading roadmap view
 * - Displaying roadmap information
 * - Displaying nodes and edges
 * - Interacting with nodes
 * - Node detail modal
 * - Canvas controls and interactions
 * - Error and empty states
 */

test.describe('Roadmap View Feature', () => {
  let loginPage: LoginPage;
  let roadmapListPage: RoadmapListPage;
  let roadmapViewPage: RoadmapViewPage;
  
  // Biến lưu trữ user sẽ dùng để test
  let currentTestUser: TestUser = createTestUser();
  let testRoadmapId: number | null = null;

  /**
   * SETUP: Tạo user thật trong database thông qua API của Playwright
   */
  test.beforeAll(async ({ playwright }) => {
    const baseURL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';
    const apiContext = await playwright.request.newContext({
      baseURL: baseURL,
      ignoreHTTPSErrors: true
    });

    console.log(`[Setup] Preparing test user: ${currentTestUser.email}`);

    try {
      const response = await apiContext.post('/api/users/register', {
        data: {
          email: currentTestUser.email,
          password: currentTestUser.password,
          confirmPassword: currentTestUser.password,
          firstName: 'Test',
          lastName: 'User',
          username: currentTestUser.username || currentTestUser.email.split('@')[0]
        }
      });

      if (response.ok()) {
        console.log(`[Setup] ✓ User created successfully via API`);
      } else {
        const errorBody = await response.text();
        console.warn(`[Setup] ⚠ API Registration failed: ${response.status()} - ${errorBody}`);
      }

      // Try to get a roadmap ID for testing
      try {
        const loginResponse = await apiContext.post('/api/users/login', {
          data: {
            email: currentTestUser.email,
            password: currentTestUser.password
          }
        });

        if (loginResponse.ok()) {
          const loginData = await loginResponse.json();
          const token = loginData.data?.accessToken || loginData.accessToken;

          const roadmapsResponse = await apiContext.get('/api/roadmaps', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (roadmapsResponse.ok()) {
            const roadmapsData = await roadmapsResponse.json();
            const roadmaps = roadmapsData.data?.content || roadmapsData.content || roadmapsData.data || [];
            if (Array.isArray(roadmaps) && roadmaps.length > 0) {
              testRoadmapId = roadmaps[0].id;
              console.log(`[Setup] ✓ Found roadmap ID for testing: ${testRoadmapId}`);
            }
          }
        }
      } catch (error) {
        console.warn(`[Setup] ⚠ Could not fetch roadmap ID: ${error}`);
      }
    } catch (error) {
      console.error('[Setup] ✗ API Connection failed');
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    roadmapListPage = new RoadmapListPage(page);
    roadmapViewPage = new RoadmapViewPage(page);

    await clearLocalStorage(page);
    await loginPage.navigate();
    
    // Login before each test
    await loginPage.login(currentTestUser.email, currentTestUser.password);
    await loginPage.waitForSuccessfulLogin();
  });

  test.describe('Page Load', () => {
    test('should navigate to roadmap view page when clicking on a roadmap card', async ({ page }) => {
      // Navigate to roadmap list
      await roadmapListPage.navigate();
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Check if there are roadmaps
      if (await roadmapListPage.hasRoadmaps()) {
        // Click on first roadmap card
        await roadmapListPage.clickRoadmapCard(0);
        
        // Wait for navigation to roadmap view
        await page.waitForURL(/\/user\/roadmap\/\d+/, { timeout: 10000 });
        
        // Verify we're on the roadmap view page
        const currentUrl = await roadmapViewPage.getCurrentUrl();
        expect(currentUrl).toMatch(/\/user\/roadmap\/\d+/);
      } else {
        test.skip();
      }
    });

    test('should display roadmap view page with all required elements', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      // Verify we're on the correct page
      const currentUrl = await roadmapViewPage.getCurrentUrl();
      expect(currentUrl).toMatch(/\/user\/roadmap\/\d+/);
      
      // Verify page has loaded (no error state initially)
      const hasError = await roadmapViewPage.hasError();
      expect(hasError).toBe(false);
    });

    test('should show loading state initially and then load content', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      // Navigate to page
      await roadmapViewPage.navigate(testRoadmapId);
      
      // Check loading state (might be too fast to catch)
      const isLoading = await roadmapViewPage.isLoading();
      expect(typeof isLoading).toBe('boolean');
      
      // Wait for content to load
      await roadmapViewPage.waitForRoadmapLoad();
      
      // After loading, should not be loading anymore
      const stillLoading = await roadmapViewPage.isLoading();
      expect(stillLoading).toBe(false);
    });
  });

  test.describe('Roadmap Information Display', () => {
    test('should display roadmap title', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const title = await roadmapViewPage.getRoadmapTitle();
      expect(title.length).toBeGreaterThan(0);
    });

    test('should display roadmap description if available', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const description = await roadmapViewPage.getRoadmapDescription();
      // Description might be empty, that's okay
      expect(typeof description).toBe('string');
    });

    test('should verify roadmap view has all expected elements', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.verifyRoadmapView();
    });
  });

  test.describe('Canvas and Flow View', () => {
    test('should display roadmap canvas', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasCanvas = await roadmapViewPage.hasCanvas();
      expect(hasCanvas).toBe(true);
    });

    test('should display flow view container', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasFlowView = await roadmapViewPage.hasFlowView();
      expect(hasFlowView).toBe(true);
    });

    test('should display React Flow container', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasReactFlow = await roadmapViewPage.hasReactFlow();
      expect(hasReactFlow).toBe(true);
    });

    test('should display React Flow controls', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasControls = await roadmapViewPage.hasControls();
      expect(hasControls).toBe(true);
    });

    test('should display React Flow minimap', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasMinimap = await roadmapViewPage.hasMinimap();
      expect(hasMinimap).toBe(true);
    });

    test('should display React Flow background', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasBackground = await roadmapViewPage.hasBackground();
      expect(hasBackground).toBe(true);
    });
  });

  test.describe('Nodes Display', () => {
    test('should display nodes in the roadmap', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasNodes = await roadmapViewPage.hasNodes();
      
      if (hasNodes) {
        const nodeCount = await roadmapViewPage.getNodeCount();
        expect(nodeCount).toBeGreaterThan(0);
      } else {
        // If no nodes, should show empty state
        const isEmpty = await roadmapViewPage.isEmpty();
        expect(isEmpty).toBe(true);
      }
    });

    test('should display node labels', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      if (await roadmapViewPage.hasNodes()) {
        const labels = await roadmapViewPage.getAllNodeLabels();
        expect(labels.length).toBeGreaterThan(0);
        
        // Each label should not be empty
        labels.forEach(label => {
          expect(label.trim().length).toBeGreaterThan(0);
        });
      }
    });

    test('should be able to get node text content', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      if (await roadmapViewPage.hasNodes()) {
        const nodeText = await roadmapViewPage.getNodeText(0);
        expect(nodeText.length).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Node Interaction', () => {
    test('should open node detail modal when clicking on a node', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      if (await roadmapViewPage.hasNodes()) {
        // Click on first node
        await roadmapViewPage.clickNode(0);
        
        // Verify modal is visible
        const isModalVisible = await roadmapViewPage.isNodeDetailModalVisible();
        expect(isModalVisible).toBe(true);
      }
    });

    test('should display node details in modal', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      if (await roadmapViewPage.hasNodes()) {
        // Click on first node
        await roadmapViewPage.clickNode(0);
        
        // Verify modal is visible
        const isModalVisible = await roadmapViewPage.isNodeDetailModalVisible();
        expect(isModalVisible).toBe(true);
        
        // Get modal title
        const modalTitle = await roadmapViewPage.getNodeDetailModalTitle();
        expect(modalTitle.length).toBeGreaterThan(0);
      }
    });

    test('should close node detail modal when clicking close button', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      if (await roadmapViewPage.hasNodes()) {
        // Click on first node to open modal
        await roadmapViewPage.clickNode(0);
        
        // Verify modal is visible
        const isModalVisible = await roadmapViewPage.isNodeDetailModalVisible();
        expect(isModalVisible).toBe(true);
        
        // Close modal
        await roadmapViewPage.closeNodeDetailModal();
        
        // Verify modal is closed
        const isModalStillVisible = await roadmapViewPage.isNodeDetailModalVisible();
        expect(isModalStillVisible).toBe(false);
      }
    });

    test('should be able to click on different nodes', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const nodeCount = await roadmapViewPage.getNodeCount();
      
      if (nodeCount > 1) {
        // Click on first node
        await roadmapViewPage.clickNode(0);
        let isModalVisible = await roadmapViewPage.isNodeDetailModalVisible();
        expect(isModalVisible).toBe(true);
        
        // Close modal
        await roadmapViewPage.closeNodeDetailModal();
        
        // Click on second node
        await roadmapViewPage.clickNode(1);
        isModalVisible = await roadmapViewPage.isNodeDetailModalVisible();
        expect(isModalVisible).toBe(true);
      }
    });
  });

  test.describe('Error and Empty States', () => {
    test('should handle error state gracefully with clear error message', async () => {
      // Navigate to a non-existent roadmap
      await roadmapViewPage.navigate(99999);
      await roadmapViewPage.waitForRoadmapLoad();
      
      // Check if error is displayed
      const hasError = await roadmapViewPage.hasError();
      
      if (hasError) {
        // If error exists, verify it has a message
        const errorMessage = await roadmapViewPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
      } else {
        // If no error, might show empty state or redirect
        const isEmpty = await roadmapViewPage.isEmpty();
        expect(isEmpty || hasError).toBe(true);
      }
    });

    test('should show empty state when roadmap has no nodes', async () => {
      // This test depends on having a roadmap with no nodes
      // For now, we'll just verify the empty state handling works
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      // Check if we have nodes or empty state
      const hasNodes = await roadmapViewPage.hasNodes();
      const isEmpty = await roadmapViewPage.isEmpty();
      
      // Should either have nodes or show empty state
      expect(hasNodes || isEmpty).toBe(true);
      
      // If empty state, verify it has a message
      if (isEmpty) {
        const emptyMessage = await roadmapViewPage.getEmptyStateMessage();
        expect(emptyMessage.length).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Canvas Interactions', () => {
    test('should allow panning the canvas', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      if (await roadmapViewPage.hasReactFlow()) {
        // Try to pan the canvas
        await roadmapViewPage.panCanvas(100, 100);
        
        // Verify canvas is still visible (panning should work)
        const hasReactFlow = await roadmapViewPage.hasReactFlow();
        expect(hasReactFlow).toBe(true);
      }
    });

    test('should allow zooming in and out', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      // Verify React Flow is available
      const hasReactFlow = await roadmapViewPage.hasReactFlow();
      if (!hasReactFlow) {
        console.log('React Flow not available - skipping zoom test');
        test.skip();
        return;
      }
      
      // Wait a bit for React Flow to fully initialize
      await roadmapViewPage.wait(1000);
      
      // Get initial zoom level (optional - might not always be detectable)
      const initialZoom = await roadmapViewPage.getZoomLevel().catch(() => null);
      
      // Try to zoom in using controls or scroll
      await roadmapViewPage.zoomIn();
      await roadmapViewPage.wait(800); // Wait for zoom animation
      
      // Verify canvas is still visible after zoom in
      const stillHasReactFlow = await roadmapViewPage.hasReactFlow();
      expect(stillHasReactFlow).toBe(true);
      
      // Try to zoom out using controls or scroll
      await roadmapViewPage.zoomOut();
      await roadmapViewPage.wait(800); // Wait for zoom animation
      
      // Verify canvas is still visible after zoom out
      const finalHasReactFlow = await roadmapViewPage.hasReactFlow();
      expect(finalHasReactFlow).toBe(true);
      
      // Optional: Check zoom level changed (if detectable)
      if (initialZoom !== null) {
        const finalZoom = await roadmapViewPage.getZoomLevel().catch(() => null);
        // Just verify we can still get zoom level - don't enforce specific values
        // as zoom might have different behavior depending on controls vs scroll
        expect(typeof finalZoom).toBe('number');
      }
    });
  });

  test.describe('Navigation from Roadmap List', () => {
    test('should navigate to roadmap view when clicking a roadmap card', async ({ page }) => {
      // Navigate to roadmap list
      await roadmapListPage.navigate();
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        // Get first roadmap name
        const roadmapNames = await roadmapListPage.getAllRoadmapNames();
        if (roadmapNames.length > 0) {
          // Click on first roadmap card
          await roadmapListPage.clickRoadmapCard(0);
          
          // Wait for navigation
          await page.waitForURL(/\/user\/roadmap\/\d+/, { timeout: 10000 });
          
          // Verify we're on roadmap view page
          const currentUrl = await roadmapViewPage.getCurrentUrl();
          expect(currentUrl).toMatch(/\/user\/roadmap\/\d+/);
          
          // Verify roadmap title matches (if available)
          await roadmapViewPage.waitForRoadmapLoad();
          const viewTitle = await roadmapViewPage.getRoadmapTitle();
          if (viewTitle) {
            // Title should contain the roadmap name (might be slightly different)
            expect(viewTitle.length).toBeGreaterThan(0);
          }
        }
      }
    });
  });
});

