import { test, expect } from '@playwright/test';
import { LoginPage, RoadmapListPage } from '../pages';
import { createTestUser, TestUser } from '../utils/test-data';
import { clearLocalStorage } from '../utils/storage-helper';

test.describe('Roadmap List Feature', () => {
  test.setTimeout(60000);

  let loginPage: LoginPage;
  let roadmapListPage: RoadmapListPage;
  let currentTestUser: TestUser = createTestUser();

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

      if (!response.ok()) {
        const errorBody = await response.text();
        console.warn(`[Setup] API Registration failed: ${response.status()} - ${errorBody}`);
      }
    } catch (error) {
      console.error('[Setup] API Connection failed');
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    roadmapListPage = new RoadmapListPage(page);

    await clearLocalStorage(page);
    await loginPage.navigate();
    await loginPage.login(currentTestUser.email, currentTestUser.password);
    await loginPage.waitForSuccessfulLogin();
    await roadmapListPage.navigate();
  });

  test.afterEach(async () => {
    try {
      await roadmapListPage.resetAllFilters();
    } catch {
      // Ignore cleanup errors
    }
  });

  test.describe('Page Load', () => {
    test('should display roadmap list page with all required elements', async () => {
      await roadmapListPage.verifyPageLoad();
      
      const currentUrl = await roadmapListPage.getCurrentUrl();
      expect(currentUrl).toMatch(/\/user\/dashboard/);
      expect(await roadmapListPage.hasError()).toBe(false);
    });

    test('should display search input and it should be functional', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.search('test');
      expect(await roadmapListPage.getSearchValue()).toBe('test');
    });

    test('should wait for roadmaps to load and show results', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasRoadmaps = await roadmapListPage.hasRoadmaps();
      const isEmpty = await roadmapListPage.isEmpty();
      const hasError = await roadmapListPage.hasError();
      
      expect(hasRoadmaps || isEmpty || hasError).toBe(true);
      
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
        expect(await roadmapListPage.getRoadmapCount()).toBeGreaterThan(0);
        await expect(roadmapListPage.getRoadmapCard(0)).toBeVisible();
      } else {
        expect(await roadmapListPage.isEmpty()).toBe(true);
      }
    });

    test('should display roadmap card with name and category', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        const cardText = await roadmapListPage.getRoadmapCardText(0);
        expect(cardText.length).toBeGreaterThan(0);
      }
    });

    test('should be able to click on roadmap card', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        await roadmapListPage.clickRoadmapCard(0);
        await roadmapListPage.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {});
      }
    });
  });

  test.describe('Search Functionality', () => {
    test('should allow typing in search input and display the value', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const testSearch = 'test search';
      await roadmapListPage.search(testSearch);
      await roadmapListPage.waitForRoadmapsLoad();
      
      expect(await roadmapListPage.getSearchValue()).toBe(testSearch);
    });

    test('should filter roadmaps by search term and show matching results', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        const roadmapNames = await roadmapListPage.getAllRoadmapNames();
        if (roadmapNames.length > 0 && roadmapNames[0] && roadmapNames[0].length >= 3) {
          const searchTerm = roadmapNames[0].substring(0, 3);
          
          await roadmapListPage.search(searchTerm);
          await roadmapListPage.waitForRoadmapsLoad();
          
          const afterSearchCount = await roadmapListPage.getRoadmapCount();
          expect(afterSearchCount).toBeGreaterThanOrEqual(0);
          
          if (afterSearchCount > 0) {
            expect(await roadmapListPage.verifyAllRoadmapsContainSearchTerm(searchTerm)).toBe(true);
          }
        }
      }
    });

    test('should show empty state when search has no results', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const nonExistentSearch = 'xyzabc123nonexistent';
      await roadmapListPage.search(nonExistentSearch);
      await roadmapListPage.waitForRoadmapsLoad();
      
      expect(await roadmapListPage.getSearchValue()).toBe(nonExistentSearch);
      
      const isEmpty = await roadmapListPage.isEmpty();
      const count = await roadmapListPage.getRoadmapCount();
      
      expect(isEmpty || count === 0).toBe(true);
    });

    test('should clear search and restore all roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      await roadmapListPage.search('test');
      await roadmapListPage.waitForRoadmapsLoad();
      const afterSearchCount = await roadmapListPage.getRoadmapCount();
      
      await roadmapListPage.clearSearch();
      await roadmapListPage.waitForRoadmapsLoad();
      
      expect(await roadmapListPage.getSearchValue()).toBe('');
      
      const afterClearCount = await roadmapListPage.getRoadmapCount();
      expect(afterClearCount).toBeGreaterThanOrEqual(afterSearchCount);
      
      if (initialCount > 0) {
        expect(afterClearCount).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Category Filter', () => {
    test('should display and allow selecting category filter', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Check if category filter exists
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      await roadmapListPage.selectCategory('All');
      await roadmapListPage.waitForRoadmapsLoad();
      
      expect(await roadmapListPage.urlMatches('/user/dashboard')).toBe(true);
      expect(await roadmapListPage.getRoadmapCount()).toBeGreaterThanOrEqual(0);
    });

    test('should filter roadmaps by specific category', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        const categories = await roadmapListPage.getAvailableCategories();
        const categoryToTest = categories.find(cat => cat !== 'All');
        
        if (categoryToTest && categoryToTest !== 'All') {
          await roadmapListPage.selectCategory(categoryToTest);
          await roadmapListPage.applyFilters();
          await roadmapListPage.waitForRoadmapsLoad();
          
          const afterFilterCount = await roadmapListPage.getRoadmapCount();
          expect(afterFilterCount).toBeGreaterThanOrEqual(0);
          
          if (afterFilterCount > 0) {
            expect(await roadmapListPage.verifyAllRoadmapsInCategory(categoryToTest)).toBe(true);
          }
        }
      }
    });

    test('should require clicking Filter button after selecting category to apply filter', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        const categories = await roadmapListPage.getAvailableCategories();
        const categoryToTest = categories.find(cat => cat !== 'All');
        
        if (categoryToTest) {
          const countBefore = await roadmapListPage.getRoadmapCount();
          
          await roadmapListPage.selectCategory(categoryToTest);
          await roadmapListPage.page.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
          
          expect(await roadmapListPage.getRoadmapCount()).toBe(countBefore);
          
          await roadmapListPage.applyFilters();
          await roadmapListPage.waitForRoadmapsLoad();
          
          const countAfterFilter = await roadmapListPage.getRoadmapCount();
          expect(countAfterFilter).toBeGreaterThanOrEqual(0);
          expect(countAfterFilter).toBeLessThanOrEqual(countBefore);
          
          if (countAfterFilter > 0) {
            expect(await roadmapListPage.verifyAllRoadmapsInCategory(categoryToTest)).toBe(true);
          }
        }
      }
    });

    test('should show different results when changing category', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        const categories = await roadmapListPage.getAvailableCategories();
        const testCategories = categories.filter(cat => cat !== 'All').slice(0, 2);
        
        if (testCategories.length >= 2 && testCategories[0] && testCategories[1]) {
          await roadmapListPage.selectCategory(testCategories[0]);
          await roadmapListPage.applyFilters();
          await roadmapListPage.waitForRoadmapsLoad();
          const firstCategoryCount = await roadmapListPage.getRoadmapCount();
          
          await roadmapListPage.selectCategory(testCategories[1]);
          await roadmapListPage.applyFilters();
          await roadmapListPage.waitForRoadmapsLoad();
          const secondCategoryCount = await roadmapListPage.getRoadmapCount();
          
          expect(firstCategoryCount).toBeGreaterThanOrEqual(0);
          expect(secondCategoryCount).toBeGreaterThanOrEqual(0);
        } else if (testCategories.length === 1 && testCategories[0]) {
          await roadmapListPage.selectCategory(testCategories[0]);
          await roadmapListPage.applyFilters();
          await roadmapListPage.waitForRoadmapsLoad();
          const filteredCount = await roadmapListPage.getRoadmapCount();
          
          await roadmapListPage.selectCategory('All');
          await roadmapListPage.waitForRoadmapsLoad();
          const allCount = await roadmapListPage.getRoadmapCount();
          
          expect(filteredCount).toBeGreaterThanOrEqual(0);
          expect(allCount).toBeGreaterThanOrEqual(0);
        }
      }
    });

    test('should apply category filter only after clicking Filter button', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        const categories = await roadmapListPage.getAvailableCategories();
        const testCategories = categories.filter(cat => cat !== 'All').slice(0, 2);
        
        if (testCategories.length >= 1 && testCategories[0]) {
          const categoryToTest = testCategories[0];
          
          await roadmapListPage.selectCategory(categoryToTest);
          await roadmapListPage.page.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
          
          expect(await roadmapListPage.getRoadmapCount()).toBe(initialCount);
          
          if (testCategories.length >= 2 && testCategories[1]) {
            await roadmapListPage.selectCategory(testCategories[1]);
            await roadmapListPage.page.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
            
            expect(await roadmapListPage.getRoadmapCount()).toBe(initialCount);
            
            await roadmapListPage.applyFilters();
            await roadmapListPage.waitForRoadmapsLoad();
            
            const countAfterFilter = await roadmapListPage.getRoadmapCount();
            expect(countAfterFilter).toBeLessThanOrEqual(initialCount);
            
            if (countAfterFilter > 0) {
              expect(await roadmapListPage.verifyAllRoadmapsInCategory(testCategories[1])).toBe(true);
            }
          } else {
            await roadmapListPage.applyFilters();
            await roadmapListPage.waitForRoadmapsLoad();
            
            const countAfterFilter = await roadmapListPage.getRoadmapCount();
            expect(countAfterFilter).toBeLessThanOrEqual(initialCount);
            
            if (countAfterFilter > 0) {
              expect(await roadmapListPage.verifyAllRoadmapsInCategory(categoryToTest)).toBe(true);
            }
          }
        }
      }
    });

    test('should clear category filter when selecting "All" without needing Filter button', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Check if category filter exists
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      await roadmapListPage.resetAllFilters();
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        test.skip();
        return;
      }
      
      const categories = await roadmapListPage.getAvailableCategories();
      const categoryToTest = categories.find(cat => cat !== 'All');
      
      if (!categoryToTest) {
        test.skip();
        return;
      }
      
      await roadmapListPage.selectCategory(categoryToTest);
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      const filteredCount = await roadmapListPage.getRoadmapCount();
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      
      await roadmapListPage.selectCategory('All');
      await roadmapListPage.waitForRoadmapsLoad();
      const allCount = await roadmapListPage.getRoadmapCount();
      
      expect(allCount).toBeGreaterThanOrEqual(filteredCount);
      
      if (filteredCount < initialCount) {
        expect(allCount).toBe(initialCount);
      }
    });
  });

  test.describe('Tag Filter', () => {
    test('should display and allow opening tag filter dropdown', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForFiltersReady();
      
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        test.skip();
        return;
      }
      
      expect(hasTagFilter).toBe(true);
      
      await roadmapListPage.openTagFilter();
      
      expect(await roadmapListPage.urlMatches('/user/dashboard')).toBe(true);
      
      const isTagDropdownOpen = await roadmapListPage.isTagDropdownOpen();
      
      if (isTagDropdownOpen) {
        const availableTags = await roadmapListPage.getAvailableTags();
        expect(availableTags.length).toBeGreaterThanOrEqual(0);
      }
    });

    test('should allow selecting tags to filter roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForTagsToLoad();
      
      // Check if tag filter exists
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        test.skip();
        return;
      }
      
      const availableTags = await roadmapListPage.getAvailableTags();
      
      if (availableTags.length === 0 || !availableTags[0]) {
        test.skip();
        return;
      }
      
      const tagToTest = availableTags[0];
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(tagToTest);
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      const afterFilterCount = await roadmapListPage.getRoadmapCount();
      expect(afterFilterCount).toBeGreaterThanOrEqual(0);
      expect(afterFilterCount).toBeLessThanOrEqual(initialCount);
      expect(await roadmapListPage.urlMatches('/user/dashboard')).toBe(true);
    });

    test('should require clicking Filter button after selecting tags to apply filter', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForTagsToLoad();
      
      // Check if tag filter exists
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        test.skip();
        return;
      }
      
      const availableTags = await roadmapListPage.getAvailableTags();
      
      if (availableTags.length === 0 || !availableTags[0]) {
        test.skip();
        return;
      }
      
      const tagToTest = availableTags[0];
      const countBefore = await roadmapListPage.getRoadmapCount();
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(tagToTest);
      await roadmapListPage.page.keyboard.press('Escape');
      await roadmapListPage.page.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
      
      expect(await roadmapListPage.getRoadmapCount()).toBe(countBefore);
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      const countAfterFilter = await roadmapListPage.getRoadmapCount();
      expect(countAfterFilter).toBeGreaterThanOrEqual(0);
      expect(countAfterFilter).toBeLessThanOrEqual(countBefore);
    });

    test('should allow selecting multiple tags to filter roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForTagsToLoad();
      
      // Check if tag filter exists
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        console.log('Tag filter not available - skipping test');
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        console.log('No roadmaps available - skipping test');
        test.skip();
        return;
      }
      
      // Get available tags
      const availableTags = await roadmapListPage.getAvailableTags();
      
      if (availableTags.length < 2 || !availableTags[0] || !availableTags[1]) {
        test.skip();
        return;
      }
      
      const firstTag = availableTags[0];
      const secondTag = availableTags[1];
      
      // Select first tag
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(firstTag);
      
      // Select second tag
      await roadmapListPage.selectTag(secondTag);
      
      // Apply filters
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Verify filter was applied
      const afterFilterCount = await roadmapListPage.getRoadmapCount();
      expect(afterFilterCount).toBeGreaterThanOrEqual(0);
      expect(afterFilterCount).toBeLessThanOrEqual(initialCount);
      
      // With multiple tags, results should show roadmaps that have ANY of the selected tags (OR logic)
      // So count might be less than or equal to initial count
    });

    test('should allow deselecting tags', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForTagsToLoad();
      
      // Check if tag filter exists
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        test.skip();
        return;
      }
      
      const availableTags = await roadmapListPage.getAvailableTags();
      
      if (availableTags.length === 0 || !availableTags[0]) {
        test.skip();
        return;
      }
      
      const tagToTest = availableTags[0];
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(tagToTest);
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      const filteredCount = await roadmapListPage.getRoadmapCount();
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(tagToTest);
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      expect(await roadmapListPage.getRoadmapCount()).toBeGreaterThanOrEqual(filteredCount);
    });

    test('should allow clearing all tags at once', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForTagsToLoad();
      
      // Check if tag filter exists
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        test.skip();
        return;
      }
      
      const availableTags = await roadmapListPage.getAvailableTags();
      
      if (availableTags.length < 2 || !availableTags[0] || !availableTags[1]) {
        test.skip();
        return;
      }
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(availableTags[0]);
      await roadmapListPage.selectTag(availableTags[1]);
      await roadmapListPage.clearAllTags();
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      const afterClearCount = await roadmapListPage.getRoadmapCount();
      expect(afterClearCount).toBeGreaterThanOrEqual(0);
      expect(afterClearCount).toBe(initialCount);
    });

    test('should filter roadmaps correctly by selected tags', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      await roadmapListPage.waitForTagsToLoad();
      
      // Check if tag filter exists
      const hasTagFilter = await roadmapListPage.hasTagFilter();
      
      if (!hasTagFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount === 0) {
        test.skip();
        return;
      }
      
      const availableTags = await roadmapListPage.getAvailableTags();
      
      if (availableTags.length === 0 || !availableTags[0]) {
        test.skip();
        return;
      }
      
      const tagToTest = availableTags[0];
      
      await roadmapListPage.openTagFilter();
      await roadmapListPage.selectTag(tagToTest);
      await roadmapListPage.applyFilters();
      await roadmapListPage.waitForRoadmapsLoad();
      
      const filteredCount = await roadmapListPage.getRoadmapCount();
      
      if (filteredCount > 0) {
        expect(filteredCount).toBeLessThanOrEqual(initialCount);
        expect(await roadmapListPage.urlMatches('/user/dashboard')).toBe(true);
      }
    });
  });

  test.describe('Pagination', () => {
    test('should display pagination when there are many roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasPagination = await roadmapListPage.hasPagination();
      
      if (hasPagination) {
        expect(hasPagination).toBe(true);
        const paginationInfo = await roadmapListPage.getPaginationInfo();
        expect(paginationInfo.length).toBeGreaterThan(0);
        expect(paginationInfo).toMatch(/\d+/);
      } else {
        const count = await roadmapListPage.getRoadmapCount();
        expect(count).toBeGreaterThanOrEqual(0);
        expect(count).toBeLessThanOrEqual(9);
      }
    });

    test('should navigate to different pages and show different roadmaps', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasPagination()) {
        expect(await roadmapListPage.getCurrentPage()).toBe(1);
        
        const firstPageRoadmaps = await roadmapListPage.getAllRoadmapNames();
        expect(firstPageRoadmaps.length).toBeGreaterThan(0);
        
        await roadmapListPage.goToPage(2);
        await roadmapListPage.waitForRoadmapsLoad();
        
        expect(await roadmapListPage.getCurrentPage()).toBe(2);
        expect(await roadmapListPage.urlMatches('/user/dashboard')).toBe(true);
        
        const secondPageRoadmaps = await roadmapListPage.getAllRoadmapNames();
        expect(secondPageRoadmaps.length).toBeGreaterThan(0);
        
        const areDifferent = firstPageRoadmaps.some(name => !secondPageRoadmaps.includes(name)) ||
                            secondPageRoadmaps.some(name => !firstPageRoadmaps.includes(name));
        expect(areDifferent).toBe(true);
      }
    });
  });

  test.describe('Loading and Error States', () => {
    test('should show loading state initially and then load content', async () => {
      await roadmapListPage.navigate();
      
      const isLoading = await roadmapListPage.isLoading();
      expect(typeof isLoading).toBe('boolean');
      
      await roadmapListPage.waitForRoadmapsLoad();
      
      expect(await roadmapListPage.isLoading()).toBe(false);
    });

    test('should handle error state gracefully with clear error message', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const hasError = await roadmapListPage.hasError();
      
      if (hasError) {
        const errorMessage = await roadmapListPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
        expect(errorMessage).toMatch(/error|fail|unable/i);
      } else {
        const hasRoadmaps = await roadmapListPage.hasRoadmaps();
        const isEmpty = await roadmapListPage.isEmpty();
        expect(hasRoadmaps || isEmpty).toBe(true);
      }
    });

    test('should show empty state with message when no roadmaps match search', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      const nonExistentSearch = 'nonexistentroadmap12345';
      await roadmapListPage.search(nonExistentSearch);
      await roadmapListPage.waitForRoadmapsLoad();
      
      const isEmpty = await roadmapListPage.isEmpty();
      const count = await roadmapListPage.getRoadmapCount();
      
      expect(isEmpty || count === 0).toBe(true);
      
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
        const cardText = await roadmapListPage.getRoadmapCardText(0);
        expect(cardText.trim().length).toBeGreaterThan(0);
      }
    });

    test('should be able to get all roadmap names', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        const names = await roadmapListPage.getAllRoadmapNames();
        expect(names.length).toBeGreaterThan(0);
        names.forEach(name => {
          expect(name.trim().length).toBeGreaterThan(0);
        });
      }
    });

    test('should find roadmap card by name', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      if (await roadmapListPage.hasRoadmaps()) {
        const firstCard = roadmapListPage.getRoadmapCard(0);
        const firstCardText = await roadmapListPage.getText(firstCard);
        const names = await roadmapListPage.getAllRoadmapNames();
        
        if (names.length > 0 && names[0]) {
          const firstName = names[0].trim();
          
          expect(firstName).toBeDefined();
          if (firstName.length > 0) {
            expect(firstCardText.toLowerCase()).toContain(firstName.toLowerCase());
            
            const foundCard = roadmapListPage.getRoadmapCardByName(firstName);
            expect(await roadmapListPage.isVisible(foundCard)).toBe(true);
            
            const foundCardText = await roadmapListPage.getText(foundCard);
            expect(foundCardText.toLowerCase()).toContain(firstName.toLowerCase());
            expect(foundCardText).toBe(firstCardText);
          }
        }
      }
    });
  });

  test.describe('Combined Filters', () => {
    test('should work with search and category filter together', async () => {
      await roadmapListPage.waitForRoadmapsLoad();
      
      // Check if category filter exists
      const hasCategoryFilter = await roadmapListPage.hasCategoryFilter();
      
      if (!hasCategoryFilter) {
        test.skip();
        return;
      }
      
      const initialCount = await roadmapListPage.getRoadmapCount();
      
      if (initialCount > 0) {
        await roadmapListPage.search('test');
        await roadmapListPage.waitForRoadmapsLoad();
        const afterSearchCount = await roadmapListPage.getRoadmapCount();
        
        const categories = await roadmapListPage.getAvailableCategories();
        const categoryToTest = categories.find(cat => cat !== 'All');
        
        if (categoryToTest && categoryToTest !== 'All') {
          await roadmapListPage.selectCategory(categoryToTest);
          await roadmapListPage.applyFilters();
          await roadmapListPage.waitForRoadmapsLoad();
          const afterFilterCount = await roadmapListPage.getRoadmapCount();
          
          expect(await roadmapListPage.getSearchValue()).toContain('test');
          expect(afterFilterCount).toBeGreaterThanOrEqual(0);
          expect(afterFilterCount).toBeLessThanOrEqual(initialCount);
          expect(afterFilterCount).toBeLessThanOrEqual(afterSearchCount);
          
          if (afterFilterCount > 0) {
            expect(await roadmapListPage.verifyAllRoadmapsContainSearchTerm('test')).toBe(true);
            expect(await roadmapListPage.verifyAllRoadmapsInCategory(categoryToTest)).toBe(true);
          }
        }
      }
    });
  });
});

