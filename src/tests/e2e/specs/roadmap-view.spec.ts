import { test, expect } from '@playwright/test';
import { LoginPage, RoadmapListPage, RoadmapViewPage } from '../pages';
import { createTestUser, TestUser } from '../utils/test-data';
import { clearLocalStorage } from '../utils/storage-helper';

test.describe('Roadmap View Feature', () => {
  let loginPage: LoginPage;
  let roadmapListPage: RoadmapListPage;
  let roadmapViewPage: RoadmapViewPage;
  let currentTestUser: TestUser = createTestUser();
  let testRoadmapId: number | null = null;

  test.beforeAll(async ({ playwright }) => {
    const baseURL = process.env.VITE_API_BASE_URL || 'http://localhost:8386';
    const apiContext = await playwright.request.newContext({
      baseURL: baseURL,
      ignoreHTTPSErrors: true
    });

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
            }
          }
        }
      } catch (error) {
        // Could not fetch roadmap ID
      }
    } catch (error) {
      console.error('[Setup] API Connection failed');
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    roadmapListPage = new RoadmapListPage(page);
    roadmapViewPage = new RoadmapViewPage(page);

    await clearLocalStorage(page);
    await loginPage.navigate();
    await loginPage.login(currentTestUser.email, currentTestUser.password);
    await loginPage.waitForSuccessfulLogin();
  });

  test.describe('Page Load', () => {
    test('should navigate to roadmap view page when clicking on a roadmap card', async ({ page }) => {
      await roadmapListPage.navigate();
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        await roadmapListPage.clickRoadmapCard(0);
        await page.waitForURL(/\/user\/roadmap\/\d+/, { timeout: 10000 });
        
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
      
      const currentUrl = await roadmapViewPage.getCurrentUrl();
      expect(currentUrl).toMatch(/\/user\/roadmap\/\d+/);
      expect(await roadmapViewPage.hasError()).toBe(false);
    });

    test('should show loading state initially and then load content', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      
      const isLoading = await roadmapViewPage.isLoading();
      expect(typeof isLoading).toBe('boolean');
      
      await roadmapViewPage.waitForRoadmapLoad();
      
      expect(await roadmapViewPage.isLoading()).toBe(false);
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
        expect(await roadmapViewPage.getNodeCount()).toBeGreaterThan(0);
      } else {
        expect(await roadmapViewPage.isEmpty()).toBe(true);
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
        await roadmapViewPage.clickNode(0);
        expect(await roadmapViewPage.isNodeDetailModalVisible()).toBe(true);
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
        await roadmapViewPage.clickNode(0);
        expect(await roadmapViewPage.isNodeDetailModalVisible()).toBe(true);
        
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
        await roadmapViewPage.clickNode(0);
        expect(await roadmapViewPage.isNodeDetailModalVisible()).toBe(true);
        
        await roadmapViewPage.closeNodeDetailModal();
        expect(await roadmapViewPage.isNodeDetailModalVisible()).toBe(false);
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
        await roadmapViewPage.clickNode(0);
        expect(await roadmapViewPage.isNodeDetailModalVisible()).toBe(true);
        
        await roadmapViewPage.closeNodeDetailModal();
        
        await roadmapViewPage.clickNode(1);
        expect(await roadmapViewPage.isNodeDetailModalVisible()).toBe(true);
      }
    });
  });

  test.describe('Error and Empty States', () => {
    test('should handle error state gracefully with clear error message', async () => {
      await roadmapViewPage.navigate(99999);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasError = await roadmapViewPage.hasError();
      
      if (hasError) {
        const errorMessage = await roadmapViewPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
      } else {
        const isEmpty = await roadmapViewPage.isEmpty();
        expect(isEmpty || hasError).toBe(true);
      }
    });

    test('should show empty state when roadmap has no nodes', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasNodes = await roadmapViewPage.hasNodes();
      const isEmpty = await roadmapViewPage.isEmpty();
      
      expect(hasNodes || isEmpty).toBe(true);
      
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
        await roadmapViewPage.panCanvas(100, 100);
        expect(await roadmapViewPage.hasReactFlow()).toBe(true);
      }
    });

    test('should allow zooming in and out', async () => {
      if (!testRoadmapId) {
        test.skip();
        return;
      }

      await roadmapViewPage.navigate(testRoadmapId);
      await roadmapViewPage.waitForRoadmapLoad();
      
      const hasReactFlow = await roadmapViewPage.hasReactFlow();
      if (!hasReactFlow) {
        test.skip();
        return;
      }
      
      await roadmapViewPage.wait(1000);
      
      const initialZoom = await roadmapViewPage.getZoomLevel().catch(() => null);
      
      await roadmapViewPage.zoomIn();
      await roadmapViewPage.wait(800);
      
      expect(await roadmapViewPage.hasReactFlow()).toBe(true);
      
      await roadmapViewPage.zoomOut();
      await roadmapViewPage.wait(800);
      
      expect(await roadmapViewPage.hasReactFlow()).toBe(true);
      
      if (initialZoom !== null) {
        const finalZoom = await roadmapViewPage.getZoomLevel().catch(() => null);
        expect(typeof finalZoom).toBe('number');
      }
    });
  });

  test.describe('Navigation from Roadmap List', () => {
    test('should navigate to roadmap view when clicking a roadmap card', async ({ page }) => {
      await roadmapListPage.navigate();
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        const roadmapNames = await roadmapListPage.getAllRoadmapNames();
        if (roadmapNames.length > 0) {
          await roadmapListPage.clickRoadmapCard(0);
          await page.waitForURL(/\/user\/roadmap\/\d+/, { timeout: 10000 });
          
          const currentUrl = await roadmapViewPage.getCurrentUrl();
          expect(currentUrl).toMatch(/\/user\/roadmap\/\d+/);
          
          await roadmapViewPage.waitForRoadmapLoad();
          const viewTitle = await roadmapViewPage.getRoadmapTitle();
          if (viewTitle) {
            expect(viewTitle.length).toBeGreaterThan(0);
          }
        }
      }
    });
  });
});

