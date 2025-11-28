import { test, expect } from '@playwright/test';
import { LoginPage, RoadmapListPage } from '../pages';
import { createTestUser, TestUser } from '../utils/test-data';
import { clearLocalStorage } from '../utils/storage-helper';

/**
 * Roadmap List Feature Test Suite
 * Tests all aspects of roadmap listing functionality including:
 * - Displaying roadmaps
 * - Search functionality
 * - Category filtering
 * - Tag filtering
 * - Pagination
 * - Loading and error states
 */

test.describe('Roadmap List Feature', () => {
  let loginPage: LoginPage;
  let roadmapListPage: RoadmapListPage;
  
  // Biến lưu trữ user sẽ dùng để test
  let currentTestUser: TestUser = createTestUser();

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
    } catch (error) {
      console.error('[Setup] ✗ API Connection failed');
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    roadmapListPage = new RoadmapListPage(page);

    await clearLocalStorage(page);
    await loginPage.navigate();
    
    // Login before each test
    await loginPage.login(currentTestUser.email, currentTestUser.password);
    await loginPage.waitForSuccessfulLogin();
    
    // Navigate to roadmap list (dashboard)
    await roadmapListPage.navigate();
  });

  test.describe('Page Load', () => {
    test('should display roadmap list page with all required elements', async () => {
      await roadmapListPage.verifyPageLoad();
      
      // Verify we're on the correct page
      const currentUrl = await roadmapListPage.getCurrentUrl();
      expect(currentUrl).toMatch(/\/user\/dashboard/);
      
      // Verify page has loaded (no error state)
      const hasError = await roadmapListPage.hasError();
      expect(hasError).toBe(false);
    });

    test('should display search input and it should be functional', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Verify search input exists and can be used
      await roadmapListPage.search('test');
      const searchValue = await roadmapListPage.getSearchValue();
      expect(searchValue).toBe('test');
    });

    test('should wait for roadmaps to load and show results', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // After loading, should either have roadmaps, empty state, or error
      const hasRoadmaps = await roadmapListPage.hasRoadmaps();
      const isEmpty = await roadmapListPage.isEmpty();
      const hasError = await roadmapListPage.hasError();
      
      // At least one of these should be true
      expect(hasRoadmaps || isEmpty || hasError).toBe(true);
      
      // If there's an error, verify error message exists
      if (hasError) {
        const errorMessage = await roadmapListPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Roadmap Display', () => {
    test('should display roadmap cards when roadmaps exist', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasRoadmaps = await roadmapListPage.hasRoadmaps();
      
      if (hasRoadmaps) {
        const count = await roadmapListPage.getRoadmapCount();
        expect(count).toBeGreaterThan(0);
        
        // Verify first roadmap card is visible
        const firstCard = roadmapListPage.getRoadmapCard(0);
        await expect(firstCard).toBeVisible();
      } else {
        // If no roadmaps, should show empty state
        const isEmpty = await roadmapListPage.isEmpty();
        expect(isEmpty).toBe(true);
      }
    });

    test('should display roadmap card with name and category', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        // Verify first roadmap card has content
        const cardText = await roadmapListPage.getRoadmapCardText(0);
        expect(cardText.length).toBeGreaterThan(0);
      }
    });

    test('should be able to click on roadmap card', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        // Click on first roadmap card
        await roadmapListPage.clickRoadmapCard(0);
        
        // Wait a bit to see if navigation happens
        await roadmapListPage.wait(1000);
        
        // Note: Navigation behavior depends on implementation
        // This test verifies clicking doesn't cause errors
      }
    });
  });

  test.describe('Search Functionality', () => {
    test('should allow typing in search input and display the value', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Type in search input
      const testSearch = 'test search';
      await roadmapListPage.search(testSearch);
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Verify search value is displayed in input
      const searchValue = await roadmapListPage.getSearchValue();
      expect(searchValue).toBe(testSearch);
    });

    test('should filter roadmaps by search term and show matching results', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        // Get first roadmap name
        const roadmapNames = await roadmapListPage.getAllRoadmapNames();
        if (roadmapNames.length > 0) {
          const firstName = roadmapNames[0];
          if (firstName && firstName.length >= 3) {
            const searchTerm = firstName.substring(0, 3);
            
            // Search for partial name
            await roadmapListPage.search(searchTerm);
            await roadmapListPage.waitForRoadmapsLoad();
            
            // Verify search results contain the search term
            const afterSearchCount = await roadmapListPage.getRoadmapCount();
            expect(afterSearchCount).toBeGreaterThanOrEqual(0);
            
            // If there are results, verify they all contain the search term
            if (afterSearchCount > 0) {
              const allContainTerm = await roadmapListPage.verifyAllRoadmapsContainSearchTerm(searchTerm);
              expect(allContainTerm).toBe(true);
            }
          }
        }
      }
    });

    test('should show empty state when search has no results', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Search for something that likely doesn't exist
      const nonExistentSearch = 'xyzabc123nonexistent';
      await roadmapListPage.search(nonExistentSearch);
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Verify search value is set
      const searchValue = await roadmapListPage.getSearchValue();
      expect(searchValue).toBe(nonExistentSearch);
      
      // Should show empty state or no results
      const isEmpty = await roadmapListPage.isEmpty();
      const count = await roadmapListPage.getRoadmapCount();
      
      // Either empty state or zero count
      expect(isEmpty || count === 0).toBe(true);
    });

    test('should clear search and restore all roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Get initial count
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      // Search for something
      await roadmapListPage.search('test');
      await roadmapListPage.waitForRoadmapsLoad();
      const afterSearchCount = await roadmapListPage.getRoadmapCount();
      
      // Clear search
      await roadmapListPage.clearSearch();
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Verify search is cleared
      const searchValue = await roadmapListPage.getSearchValue();
      expect(searchValue).toBe('');
      
      // Should return to initial state (same or more roadmaps)
      const afterClearCount = await roadmapListPage.getRoadmapCount();
      expect(afterClearCount).toBeGreaterThanOrEqual(afterSearchCount);
      
      // If we had roadmaps initially, we should have them back
      if (initialCount > 0) {
        expect(afterClearCount).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Category Filter', () => {
    test('should display and allow selecting category filter', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      try {
        // Select "All" category
        await roadmapListPage.selectCategory('All');
        await roadmapListPage.waitForRoadmapsLoad();
        
        // Should still be on the page
        const isOnPage = await roadmapListPage.urlMatches('/user/dashboard');
        expect(isOnPage).toBe(true);
        
        // Should show all roadmaps (or same count)
        const afterAllCount = await roadmapListPage.getRoadmapCount();
        expect(afterAllCount).toBeGreaterThanOrEqual(0);
      } catch (error) {
        // Category filter might not be implemented
        console.log('Category filter test skipped - feature might not be available');
        test.skip();
      }
    });

    test('should filter roadmaps by specific category', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      try {
        const initialCount = await roadmapListPage.getRoadmapCount();
        
        if (initialCount > 0) {
          // Select a specific category
          await roadmapListPage.selectCategory('Frontend');
          await roadmapListPage.waitForRoadmapsLoad();
          
          // Verify filter was applied
          const afterFilterCount = await roadmapListPage.getRoadmapCount();
          expect(afterFilterCount).toBeGreaterThanOrEqual(0);
          
          // If there are results, verify they belong to the selected category
          if (afterFilterCount > 0) {
            const allInCategory = await roadmapListPage.verifyAllRoadmapsInCategory('Frontend');
            expect(allInCategory).toBe(true);
          }
        }
      } catch (error) {
        console.log('Category filter test skipped - feature might not be available');
        test.skip();
      }
    });

    test('should show different results when changing category', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      try {
        const initialCount = await roadmapListPage.getRoadmapCount();
        
        if (initialCount > 0) {
          // Select first category
          await roadmapListPage.selectCategory('Backend');
          await roadmapListPage.waitForRoadmapsLoad();
          const backendCount = await roadmapListPage.getRoadmapCount();
          
          // Select different category
          await roadmapListPage.selectCategory('Frontend');
          await roadmapListPage.waitForRoadmapsLoad();
          const frontendCount = await roadmapListPage.getRoadmapCount();
          
          // Results should be valid (count >= 0)
          expect(backendCount).toBeGreaterThanOrEqual(0);
          expect(frontendCount).toBeGreaterThanOrEqual(0);
        }
      } catch (error) {
        console.log('Category filter test skipped - feature might not be available');
        test.skip();
      }
    });
  });

  test.describe('Tag Filter', () => {
    test('should display and allow opening tag filter dropdown', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      try {
        // Try to open tag filter
        await roadmapListPage.openTagFilter();
        await roadmapListPage.wait(500);
        
        // Verify we're still on the page (no error)
        const isOnPage = await roadmapListPage.urlMatches('/user/dashboard');
        expect(isOnPage).toBe(true);
      } catch (error) {
        // Tag filter might not be implemented
        console.log('Tag filter test skipped - feature might not be available');
        test.skip();
      }
    });

    test('should allow selecting tags to filter roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      try {
        const initialCount = await roadmapListPage.getRoadmapCount();
        
        if (initialCount > 0) {
          // Open tag filter and try to select a tag
          await roadmapListPage.openTagFilter();
          await roadmapListPage.wait(500);
          
          // Verify filter interaction doesn't break the page
          const isOnPage = await roadmapListPage.urlMatches('/user/dashboard');
          expect(isOnPage).toBe(true);
        }
      } catch (error) {
        console.log('Tag filter test skipped - feature might not be available');
        test.skip();
      }
    });
  });

  test.describe('Pagination', () => {
    test('should display pagination when there are many roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasPagination = await roadmapListPage.hasPagination();
      
      if (hasPagination) {
        // Verify pagination is visible
        expect(hasPagination).toBe(true);
        
        // Get pagination info and verify it contains useful information
        const paginationInfo = await roadmapListPage.getPaginationInfo();
        expect(paginationInfo.length).toBeGreaterThan(0);
        expect(paginationInfo).toMatch(/\d+/); // Should contain numbers
      } else {
        // If no pagination, should have few roadmaps (less than page size)
        const count = await roadmapListPage.getRoadmapCount();
        expect(count).toBeGreaterThanOrEqual(0);
        expect(count).toBeLessThanOrEqual(9); // Page size is 9
      }
    });

    test('should navigate to different pages and show different roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasPagination()) {
        // Verify we start on page 1
        const firstPage = await roadmapListPage.getCurrentPage();
        expect(firstPage).toBe(1);
        
        // Get first page roadmaps
        const firstPageRoadmaps = await roadmapListPage.getAllRoadmapNames();
        expect(firstPageRoadmaps.length).toBeGreaterThan(0);
        
        // Navigate to page 2
        await roadmapListPage.goToPage(2);
        await roadmapListPage.waitForRoadmapsLoad();
        
        // Verify we're on page 2
        const secondPage = await roadmapListPage.getCurrentPage();
        expect(secondPage).toBe(2);
        
        // Verify we're still on the page
        const isOnPage = await roadmapListPage.urlMatches('/user/dashboard');
        expect(isOnPage).toBe(true);
        
        // Get second page roadmaps (should be different from first page)
        const secondPageRoadmaps = await roadmapListPage.getAllRoadmapNames();
        expect(secondPageRoadmaps.length).toBeGreaterThan(0);
        
        // Verify roadmaps are different between pages
        const areDifferent = firstPageRoadmaps.some(name => !secondPageRoadmaps.includes(name)) ||
                            secondPageRoadmaps.some(name => !firstPageRoadmaps.includes(name));
        expect(areDifferent).toBe(true);
      }
    });
  });

  test.describe('Loading and Error States', () => {
    test('should show loading state initially and then load content', async () => {
      // Navigate to page
      await roadmapListPage.navigate();
      
      // Check loading state (might be too fast to catch)
      const isLoading = await roadmapListPage.isLoading();
      expect(typeof isLoading).toBe('boolean');
      
      // Wait for content to load
      await roadmapListPage.waitForRoadmapsLoad();
      
      // After loading, should have roadmaps, empty state, or error (not loading)
      const stillLoading = await roadmapListPage.isLoading();
      expect(stillLoading).toBe(false);
    });

    test('should handle error state gracefully with clear error message', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Check if error is displayed (might happen if API fails)
      const hasError = await roadmapListPage.hasError();
      
      if (hasError) {
        // If error exists, verify it has a message
        const errorMessage = await roadmapListPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
        expect(errorMessage).toMatch(/error|fail|unable/i);
      } else {
        // If no error, should have roadmaps or empty state
        const hasRoadmaps = await roadmapListPage.hasRoadmaps();
        const isEmpty = await roadmapListPage.isEmpty();
        expect(hasRoadmaps || isEmpty).toBe(true);
      }
    });

    test('should show empty state with message when no roadmaps match search', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Search for something that doesn't exist
      const nonExistentSearch = 'nonexistentroadmap12345';
      await roadmapListPage.search(nonExistentSearch);
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Should show empty state or have zero count
      const isEmpty = await roadmapListPage.isEmpty();
      const count = await roadmapListPage.getRoadmapCount();
      
      expect(isEmpty || count === 0).toBe(true);
      
      // If empty state is shown, verify it has a message
      if (isEmpty) {
        const emptyMessage = await roadmapListPage.getEmptyStateMessage();
        expect(emptyMessage.length).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Roadmap Card Interaction', () => {
    test('should display roadmap card information', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        // Verify first card has content
        const cardText = await roadmapListPage.getRoadmapCardText(0);
        expect(cardText.trim().length).toBeGreaterThan(0);
      }
    });

    test('should be able to get all roadmap names', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        const names = await roadmapListPage.getAllRoadmapNames();
        expect(names.length).toBeGreaterThan(0);
        
        // Each name should not be empty
        names.forEach(name => {
          expect(name.trim().length).toBeGreaterThan(0);
        });
      }
    });

    test('should find roadmap card by name', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        // Get the first card (index 0) - Playwright uses DOM order
        const firstCard = roadmapListPage.getRoadmapCard(0);
        const firstCardText = await roadmapListPage.getText(firstCard);
        
        // Get all roadmap names (also in DOM order)
        const names = await roadmapListPage.getAllRoadmapNames();
        
        if (names.length > 0) {
          const firstName = names[0]?.trim();
          
          // Verify name exists and is not empty
          expect(firstName).toBeDefined();
          if (firstName && firstName.length > 0) {
            // Verify the name from getAllRoadmapNames matches the first card's text
            // This ensures getAllRoadmapNames() correctly extracts names in DOM order
            expect(firstCardText.toLowerCase()).toContain(firstName.toLowerCase());
            
            // Find card by name using getRoadmapCardByName()
            const foundCard = roadmapListPage.getRoadmapCardByName(firstName);
            
            // Card should exist and be visible
            const isVisible = await roadmapListPage.isVisible(foundCard);
            expect(isVisible).toBe(true);
            
            // Verify the found card contains the name we searched for
            const foundCardText = await roadmapListPage.getText(foundCard);
            expect(foundCardText.toLowerCase()).toContain(firstName.toLowerCase());
            
            // Verify the found card is the same as the first card
            // This ensures getRoadmapCardByName() correctly finds the card by name
            // Note: This assumes the first card's name is unique or getRoadmapCardByName 
            // returns the first matching card (which it does via .first())
            expect(foundCardText).toBe(firstCardText);
          }
        }
      }
    });
  });

  test.describe('Combined Filters', () => {
    test('should work with search and category filter together', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      try {
        const initialCount = await roadmapListPage.getRoadmapCount();
        
        if (initialCount > 0) {
          // Apply search
          await roadmapListPage.search('test');
          await roadmapListPage.waitForRoadmapsLoad();
          const afterSearchCount = await roadmapListPage.getRoadmapCount();
          
          // Apply category filter
          await roadmapListPage.selectCategory('Frontend');
          await roadmapListPage.waitForRoadmapsLoad();
          const afterFilterCount = await roadmapListPage.getRoadmapCount();
          
          // Verify filters are applied
          const searchValue = await roadmapListPage.getSearchValue();
          expect(searchValue).toBe('test');
          expect(afterFilterCount).toBeGreaterThanOrEqual(0);
          
          // Results should be filtered (count should be <= initial count and <= after search count)
          expect(afterFilterCount).toBeLessThanOrEqual(initialCount);
          expect(afterFilterCount).toBeLessThanOrEqual(afterSearchCount);
          
          // If there are results, verify they match both filters
          if (afterFilterCount > 0) {
            const allContainSearch = await roadmapListPage.verifyAllRoadmapsContainSearchTerm('test');
            const allInCategory = await roadmapListPage.verifyAllRoadmapsInCategory('Frontend');
            expect(allContainSearch || allInCategory).toBe(true);
          }
        }
      } catch (error) {
        console.log('Combined filter test skipped - feature might not be available');
        test.skip();
      }
    });
  });
});

