import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Roadmap List Page Object
 * Represents the roadmap list page (displayed on Dashboard)
 * Used for testing roadmap listing, search, and filter functionality
 */
export class RoadmapListPage extends BasePage {
  // Page URL
  private readonly path = '/user/dashboard';

  // Locators using user-facing selectors
  private readonly pageTitle: Locator;
  private readonly searchInput: Locator;
  private readonly categoryFilter: Locator;
  private readonly tagFilter: Locator;
  private readonly filterButton: Locator;
  private readonly roadmapCards: Locator;
  private readonly loadingSpinner: Locator;
  private readonly errorAlert: Locator;
  private readonly emptyState: Locator;
  private readonly pagination: Locator;
  private readonly paginationInfo: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize locators with user-facing selectors
    this.pageTitle = page.getByRole('heading', { name: /roadmaps/i });

    // Search input
    this.searchInput = page.getByPlaceholder(/search/i)
      .or(page.locator('input[type="text"]').filter({ hasText: /search/i }))
      .or(page.locator('.ant-input-search input'));

    // Category filter dropdown
    this.categoryFilter = page.getByRole('combobox', { name: /category/i })
      .or(page.locator('.ant-select').first());

    // Tag filter - the dropdown trigger
    // Try multiple strategies: by class, by text content, by icon
    this.tagFilter = page.locator('.tags-select-display')
      .or(page.locator('.tags-dropdown-trigger'))
      .or(page.locator('text=Tags').locator('..').locator('..')) // Find by text and go up to parent
      .or(page.getByText('Tags', { exact: false }).locator('..').locator('..'))
      .or(page.locator('.ant-dropdown-trigger').filter({ has: page.locator('.tags-select-display') }))
      .or(page.getByRole('button', { name: /tag/i }))
      .or(page.locator('[data-testid="tag-filter"]'));

    // Filter button
    this.filterButton = page.getByRole('button', { name: /filter|apply/i })
      .or(page.locator('.ant-btn').filter({ hasText: /filter/i }));

    // Roadmap cards - using multiple strategies
    this.roadmapCards = page.locator('.roadmap-card')
      .or(page.locator('[data-testid="roadmap-card"]'))
      .or(page.locator('.ant-card').filter({ has: page.locator('text=/roadmap/i') }));

    // Loading state
    this.loadingSpinner = page.locator('.ant-spin')
      .or(page.locator('[data-testid="loading"]'));

    // Error state
    this.errorAlert = page.getByRole('alert')
      .or(page.locator('.ant-alert-error'));

    // Empty state
    this.emptyState = page.getByText(/no roadmaps found/i)
      .or(page.locator('.ant-empty'));

    // Pagination
    this.pagination = page.locator('.ant-pagination')
      .or(page.locator('[data-testid="pagination"]'));

    this.paginationInfo = page.locator('.ant-pagination-total-text')
      .or(page.getByText(/of \d+ roadmaps/i));
  }

  /**
   * Navigate to the roadmap list page (dashboard)
   */
  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  /**
   * Verify that the roadmap list page has loaded correctly
   */
  async verifyPageLoad(): Promise<void> {
    // Wait for page to load
    await this.page.waitForURL(/\/user\/dashboard/);

    // Verify key elements are present
    try {
      await expect(this.pageTitle).toBeVisible({ timeout: 10000 });
    } catch {
      // If no page title, check for search input or roadmap cards
      await expect(this.searchInput.or(this.roadmapCards).first()).toBeVisible({ timeout: 10000 });
    }
  }

  /**
   * Wait for roadmaps to load (wait for loading spinner to disappear)
   */
  async waitForRoadmapsLoad(): Promise<void> {
    // Wait for loading spinner to disappear
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10000 });
    } catch {
      // Loading spinner might not appear if data loads quickly
    }
    // Wait a bit for cards to render
    await this.wait(500);
  }

  /**
   * Get all roadmap cards
   * @returns Array of roadmap card locators
   */
  async getRoadmapCards(): Promise<Locator[]> {
    await this.waitForRoadmapsLoad();
    const count = await this.roadmapCards.count();
    const cards: Locator[] = [];
    for (let i = 0; i < count; i++) {
      cards.push(this.roadmapCards.nth(i));
    }
    return cards;
  }

  /**
   * Get the number of roadmap cards displayed
   * @returns Number of roadmap cards
   */
  async getRoadmapCount(): Promise<number> {
    await this.waitForRoadmapsLoad();
    return await this.roadmapCards.count();
  }

  /**
   * Check if roadmaps are displayed
   * @returns true if at least one roadmap card is visible
   */
  async hasRoadmaps(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    const count = await this.roadmapCards.count();
    return count > 0;
  }

  /**
   * Get roadmap card by index
   * @param index - Index of the roadmap card (0-based)
   * @returns Locator for the roadmap card
   */
  getRoadmapCard(index: number): Locator {
    return this.roadmapCards.nth(index);
  }

  /**
   * Get roadmap card by name/title
   * @param name - Name or title of the roadmap
   * @returns Locator for the roadmap card
   */
  getRoadmapCardByName(name: string): Locator {
    return this.roadmapCards.filter({ hasText: new RegExp(name, 'i') }).first();
  }

  /**
   * Click on a roadmap card
   * @param index - Index of the roadmap card to click
   */
  async clickRoadmapCard(index: number): Promise<void> {
    const card = this.getRoadmapCard(index);
    await this.click(card);
  }

  /**
   * Click on a roadmap card by name
   * @param name - Name of the roadmap to click
   */
  async clickRoadmapCardByName(name: string): Promise<void> {
    const card = this.getRoadmapCardByName(name);
    await this.click(card);
  }

  /**
   * Get text content of a roadmap card
   * @param index - Index of the roadmap card
   * @returns Text content of the roadmap card
   */
  async getRoadmapCardText(index: number): Promise<string> {
    const card = this.getRoadmapCard(index);
    return await this.getText(card);
  }

  /**
   * Search for roadmaps
   * @param searchText - Text to search for
   */
  async search(searchText: string): Promise<void> {
    await this.fill(this.searchInput, searchText);
    // Wait a bit for search to trigger (debounce)
    await this.wait(500);
  }

  /**
   * Clear search input
   */
  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
    await this.wait(500);
  }

  /**
   * Select category filter
   * @param category - Category name to filter by (or "All" to clear)
   */
  async selectCategory(category: string): Promise<void> {
    await this.click(this.categoryFilter);
    await this.wait(300);
    
    if (category === 'All') {
      // For "All", clear the selection or select the first "All" option if available
      try {
        // Try to find and click "All" option
        const allOption = this.page.locator('.ant-select-item-option-content')
          .filter({ hasText: /^all$/i })
          .first();
        if (await this.isVisible(allOption)) {
          await this.click(allOption);
        } else {
          // If no "All" option, clear the selection
          await this.page.keyboard.press('Escape');
        }
      } catch {
        // Clear selection
        await this.page.keyboard.press('Escape');
      }
    } else {
      // Select the category option
      const option = this.page.locator('.ant-select-item-option-content')
        .filter({ hasText: new RegExp(`^${category}$`, 'i') })
        .first();
      await this.click(option);
    }
    
    await this.wait(500);
  }

  /**
   * Clear category filter (select "All")
   */
  async clearCategoryFilter(): Promise<void> {
    await this.selectCategory('All');
  }

  /**
   * Open tag filter dropdown
   */
  async openTagFilter(): Promise<void> {
    await this.waitForRoadmapsLoad();
    await this.wait(1000); // Wait for filters to render
    
    // Find filter section first
    const filterSection = this.page.locator('.roadmap-list-filters');
    const hasFilterSection = await filterSection.count() > 0;
    if (!hasFilterSection) {
      throw new Error('Filter section not found on page');
    }
    
    // Try to find and click the tag filter using multiple strategies within filter section
    const selectors = [
      { locator: filterSection.locator('.tags-select-display').first(), name: '.tags-select-display' },
      { locator: filterSection.locator('.tags-dropdown-trigger').first(), name: '.tags-dropdown-trigger' },
      { locator: filterSection.getByText('Tags', { exact: false }).first(), name: 'text=Tags' },
      { locator: filterSection.locator('.ant-dropdown-trigger').filter({ has: this.page.locator('.tags-select-display') }).first(), name: 'ant-dropdown with tags-select' },
      // Fallback: try to find any clickable element containing "Tags"
      { locator: filterSection.locator('*:has-text("Tags")').first(), name: 'any element with Tags text' }
    ];
    
    let clicked = false;
    for (const { locator, name } of selectors) {
      try {
        const count = await locator.count();
        if (count > 0) {
          await locator.waitFor({ state: 'attached', timeout: 3000 });
          const isVisible = await locator.isVisible().catch(() => false);
          
          if (isVisible) {
            // Check if disabled
            const isDisabled = await locator.isDisabled().catch(() => false);
            if (!isDisabled) {
              await this.click(locator);
              clicked = true;
              break;
            } else {
              // Wait a bit more if disabled (might be loading)
              await this.wait(1000);
              const stillDisabled = await locator.isDisabled().catch(() => false);
              if (!stillDisabled) {
                await this.click(locator);
                clicked = true;
                break;
              }
            }
          }
        }
      } catch (error) {
        // Try next selector
        continue;
      }
    }
    
    if (!clicked) {
      throw new Error('Could not find or click tag filter element. Tried multiple selectors within filter section.');
    }
    
    await this.wait(300);
  }

  /**
   * Select tag filter
   * @param tag - Tag name to filter by
   */
  async selectTag(tag: string): Promise<void> {
    // Open tag filter if not already open
    if (!(await this.isTagDropdownOpen())) {
      await this.openTagFilter();
      await this.wait(300);
    }
    
    // Select the tag option - tags are clickable elements with class "tag-item"
    const tagOption = this.page.locator('.tag-item')
      .filter({ hasText: new RegExp(tag, 'i') })
      .first();
    
    await this.click(tagOption);
    await this.wait(300);
  }

  /**
   * Apply filters (click filter button if exists)
   */
  async applyFilters(): Promise<void> {
    if (await this.filterButton.isVisible({ timeout: 2000 })) {
      await this.click(this.filterButton);
      await this.waitForRoadmapsLoad();
    }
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
    await this.waitForRoadmapsLoad();
    return await this.isVisible(this.emptyState);
  }

  /**
   * Get empty state message
   * @returns Empty state message text
   */
  async getEmptyStateMessage(): Promise<string> {
    try {
      await this.emptyState.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.emptyState);
    } catch {
      return '';
    }
  }

  /**
   * Check if pagination is visible
   * @returns true if pagination is visible
   */
  async hasPagination(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    return await this.isVisible(this.pagination);
  }

  /**
   * Get pagination info text
   * @returns Pagination info text (e.g., "1-9 of 20 roadmaps")
   */
  async getPaginationInfo(): Promise<string> {
    try {
      await this.paginationInfo.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.paginationInfo);
    } catch {
      return '';
    }
  }

  /**
   * Click on a pagination page number
   * @param pageNumber - Page number to navigate to
   */
  async goToPage(pageNumber: number): Promise<void> {
    if (await this.hasPagination()) {
      const pageButton = this.page.locator('.ant-pagination-item').filter({ hasText: pageNumber.toString() });
      await this.click(pageButton);
      await this.waitForRoadmapsLoad();
    }
  }

  /**
   * Get current page number from pagination
   * @returns Current page number or 1 if pagination not visible
   */
  async getCurrentPage(): Promise<number> {
    if (!(await this.hasPagination())) {
      return 1;
    }
    
    try {
      const activePage = this.page.locator('.ant-pagination-item-active');
      const pageText = await this.getText(activePage);
      return parseInt(pageText) || 1;
    } catch {
      return 1;
    }
  }

  /**
   * Verify roadmap card contains expected information
   * @param index - Index of the roadmap card
   * @param expectedName - Expected roadmap name (optional)
   * @param expectedCategory - Expected category (optional)
   */
  async verifyRoadmapCard(index: number, expectedName?: string, expectedCategory?: string): Promise<void> {
    const card = this.getRoadmapCard(index);
    await expect(card).toBeVisible();

    if (expectedName) {
      await expect(card).toContainText(new RegExp(expectedName, 'i'));
    }

    if (expectedCategory) {
      await expect(card).toContainText(new RegExp(expectedCategory, 'i'));
    }
  }

  /**
   * Get all roadmap names from displayed cards
   * @returns Array of roadmap names
   */
  async getAllRoadmapNames(): Promise<string[]> {
    await this.waitForRoadmapsLoad();
    const count = await this.getRoadmapCount();
    const names: string[] = [];

    for (let i = 0; i < count; i++) {
      const card = this.getRoadmapCard(i);
      const text = await this.getText(card);
      // Extract roadmap name from card text (usually the first line or heading)
      const lines = text.split('\n').filter(line => line.trim());
      if (lines.length > 0 && lines[0]) {
        names.push(lines[0].trim());
      }
    }

    return names;
  }

  /**
   * Get search input value
   * @returns Current search input value
   */
  async getSearchValue(): Promise<string> {
    return await this.searchInput.inputValue();
  }

  /**
   * Verify all displayed roadmaps contain search term in their name
   * @param searchTerm - Search term to verify
   * @returns true if all roadmaps contain the search term
   */
  async verifyAllRoadmapsContainSearchTerm(searchTerm: string): Promise<boolean> {
    const names = await this.getAllRoadmapNames();
    if (names.length === 0) return true; // Empty results are valid
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return names.every(name => name.toLowerCase().includes(lowerSearchTerm));
  }

  /**
   * Verify all displayed roadmaps belong to a specific category
   * @param category - Category name to verify
   * @returns true if all roadmaps belong to the category
   */
  async verifyAllRoadmapsInCategory(category: string): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    const count = await this.getRoadmapCount();
    if (count === 0) return true; // Empty results are valid
    
    const lowerCategory = category.toLowerCase();
    for (let i = 0; i < count; i++) {
      const card = this.getRoadmapCard(i);
      const text = await this.getText(card);
      // Check if card text contains the category
      if (!text.toLowerCase().includes(lowerCategory)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Check if category filter is available
   * @returns true if category filter is visible
   */
  async hasCategoryFilter(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    return await this.isVisible(this.categoryFilter);
  }

  /**
   * Get available categories from the category filter dropdown
   * @returns Array of category names
   */
  async getAvailableCategories(): Promise<string[]> {
    if (!(await this.hasCategoryFilter())) {
      return [];
    }

    try {
      await this.click(this.categoryFilter);
      await this.wait(300);
      
      // Get all option elements
      const options = this.page.locator('.ant-select-item-option-content');
      const count = await options.count();
      const categories: string[] = ['All']; // Always include "All"
      
      for (let i = 0; i < count; i++) {
        const option = options.nth(i);
        const text = await this.getText(option);
        if (text && text.trim() && text.trim() !== 'All') {
          categories.push(text.trim());
        }
      }
      
      // Close dropdown by clicking outside or pressing Escape
      await this.page.keyboard.press('Escape');
      await this.wait(200);
      
      return categories;
    } catch {
      return [];
    }
  }

  /**
   * Check if tag filter is available
   * @returns true if tag filter exists and is visible or can be interacted with
   */
  async hasTagFilter(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    await this.wait(1000); // Wait a bit for filters section to render
    
    // First, check if filter section exists
    const filterSection = this.page.locator('.roadmap-list-filters');
    const hasFilterSection = await filterSection.count() > 0;
    if (!hasFilterSection) {
      return false;
    }
    
    // Try multiple strategies to find the tag filter within the filter section
    const selectors = [
      // Direct class selectors
      filterSection.locator('.tags-select-display'),
      filterSection.locator('.tags-dropdown-trigger'),
      // Find by text content
      filterSection.getByText('Tags', { exact: false }),
      // Ant Design dropdown wrapper
      filterSection.locator('.ant-dropdown-trigger').filter({ has: this.page.locator('.tags-select-display') }),
      // Any element containing "Tags" text that's clickable
      filterSection.locator('*:has-text("Tags")').first(),
    ];
    
    for (const element of selectors) {
      try {
        const count = await element.count();
        if (count > 0) {
          // Check if it's visible
          const isVisible = await element.first().isVisible().catch(() => false);
          if (isVisible) {
            return true;
          }
          // Even if not visible, check if it exists in DOM (might be hidden but still interactable)
          const isAttached = await element.first().evaluate((el) => {
            return el.offsetParent !== null || window.getComputedStyle(el).display !== 'none';
          }).catch(() => false);
          if (isAttached) {
            return true;
          }
        }
      } catch {
        // Try next selector
        continue;
      }
    }
    
    return false;
  }

  /**
   * Check if tag dropdown is open
   * @returns true if tag dropdown is open
   */
  async isTagDropdownOpen(): Promise<boolean> {
    try {
      const dropdown = this.page.locator('.tags-dropdown-content');
      return await this.isVisible(dropdown);
    } catch {
      return false;
    }
  }

  /**
   * Get available tags from the tag filter dropdown
   * @returns Array of tag names
   */
  async getAvailableTags(): Promise<string[]> {
    if (!(await this.hasTagFilter())) {
      return [];
    }

    try {
      // Open tag filter if not already open
      if (!(await this.isTagDropdownOpen())) {
        await this.openTagFilter();
        await this.wait(300);
      }
      
      // Get all tag elements from the dropdown
      const tagElements = this.page.locator('.tag-item');
      const count = await tagElements.count();
      const tags: string[] = [];
      
      for (let i = 0; i < count; i++) {
        const tag = tagElements.nth(i);
        const text = await this.getText(tag);
        if (text && text.trim()) {
          tags.push(text.trim());
        }
      }
      
      return tags;
    } catch {
      return [];
    }
  }

  /**
   * Clear all selected tags using the "Clear all" button in the dropdown
   */
  async clearAllTags(): Promise<void> {
    // Open tag filter if not already open
    if (!(await this.isTagDropdownOpen())) {
      await this.openTagFilter();
      await this.wait(300);
    }
    
    try {
      // Find and click the "Clear all" button
      const clearAllButton = this.page.locator('.tags-clear-all')
        .or(this.page.getByRole('button', { name: /clear all/i }));
      
      if (await this.isVisible(clearAllButton)) {
        await this.click(clearAllButton);
        await this.wait(300);
      }
    } catch {
      // If clear all button is not visible, it might mean no tags are selected
      // In that case, do nothing
    }
  }
}

