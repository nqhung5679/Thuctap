import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class RoadmapListPage extends BasePage {
  private readonly path = '/user/dashboard';

  private readonly pageTitle: Locator;
  private readonly searchInput: Locator;
  private readonly categoryFilter: Locator;
  private readonly filterButton: Locator;
  private readonly roadmapCards: Locator;
  private readonly loadingSpinner: Locator;
  private readonly errorAlert: Locator;
  private readonly emptyState: Locator;
  private readonly pagination: Locator;
  private readonly paginationInfo: Locator;

  constructor(page: Page) {
    super(page);

    this.pageTitle = page.getByRole('heading', { name: /roadmaps/i });

    this.searchInput = page.getByPlaceholder(/search/i)
      .or(page.locator('input[type="text"]').filter({ hasText: /search/i }))
      .or(page.locator('.ant-input-search input'));

    this.categoryFilter = page.getByRole('combobox', { name: /category/i })
      .or(page.locator('.ant-select').first());

    this.filterButton = page.locator('.filter-button')
      .or(page.getByRole('button').filter({ 
        hasText: /filter|apply/i,
        hasNotText: /clear/i 
      }))
      .first();

    this.roadmapCards = page.locator('.roadmap-card')
      .or(page.locator('[data-testid="roadmap-card"]'))
      .or(page.locator('.ant-card').filter({ has: page.locator('text=/roadmap/i') }));

    this.loadingSpinner = page.locator('.ant-spin')
      .or(page.locator('[data-testid="loading"]'));

    this.errorAlert = page.getByRole('alert')
      .or(page.locator('.ant-alert-error'));

    this.emptyState = page.getByText(/no roadmaps found/i)
      .or(page.locator('.ant-empty'));

    this.pagination = page.locator('.ant-pagination')
      .or(page.locator('[data-testid="pagination"]'));

    this.paginationInfo = page.locator('.ant-pagination-total-text')
      .or(page.getByText(/of \d+ roadmaps/i));
  }

  async navigate(): Promise<void> {
    await this.goto(this.path);
    await this.verifyPageLoad();
  }

  async verifyPageLoad(): Promise<void> {
    await this.page.waitForURL(/\/user\/dashboard/);

    try {
      await expect(this.pageTitle).toBeVisible({ timeout: 10000 });
    } catch {
      await expect(this.searchInput.or(this.roadmapCards).first()).toBeVisible({ timeout: 10000 });
    }
  }

  async waitForRoadmapsLoad(): Promise<void> {
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10000 });
    } catch {
      // Loading spinner might not appear if data loads quickly
    }
    try {
      await Promise.race([
        this.roadmapCards.first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {}),
        this.emptyState.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {})
      ]);
    } catch {
      // Cards might not appear if there are no roadmaps
    }
  }

  async waitForFiltersReady(): Promise<void> {
    const filterSection = this.page.locator('.roadmap-list-filters');
    await filterSection.waitFor({ state: 'attached', timeout: 5000 }).catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  }

  /**
   * Wait for tags to load from API
   */
  async waitForTagsToLoad(): Promise<void> {
    await this.waitForFiltersReady();
    // Wait for tag filter to be available
    const tagFilter = this.page.locator('.tags-select-display').or(this.page.locator('.tags-dropdown-trigger'));
    try {
      await tagFilter.first().waitFor({ state: 'attached', timeout: 5000 });
    } catch {
      // Tag filter might not exist
    }
  }

  /**
   * Wait for dropdown to open/close
   */
  async waitForDropdownState(open: boolean): Promise<void> {
    if (open) {
      await this.page.locator('.ant-select-dropdown, .tags-dropdown-content')
        .first()
        .waitFor({ state: 'visible', timeout: 3000 })
        .catch(() => {});
    } else {
      await this.page.locator('.ant-select-dropdown, .tags-dropdown-content')
        .first()
        .waitFor({ state: 'hidden', timeout: 3000 })
        .catch(() => {});
    }
  }

  async waitForDebounce(): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout: 2000 }).catch(() => {});
  }

  async getRoadmapCards(): Promise<Locator[]> {
    await this.waitForRoadmapsLoad();
    const count = await this.roadmapCards.count();
    const cards: Locator[] = [];
    for (let i = 0; i < count; i++) {
      cards.push(this.roadmapCards.nth(i));
    }
    return cards;
  }

  async getRoadmapCount(): Promise<number> {
    await this.waitForRoadmapsLoad();
    return await this.roadmapCards.count();
  }

  async hasRoadmaps(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    const count = await this.roadmapCards.count();
    return count > 0;
  }

  getRoadmapCard(index: number): Locator {
    return this.roadmapCards.nth(index);
  }

  getRoadmapCardByName(name: string): Locator {
    return this.roadmapCards.filter({ hasText: new RegExp(name, 'i') }).first();
  }

  async clickRoadmapCard(index: number): Promise<void> {
    const card = this.getRoadmapCard(index);
    await this.click(card);
  }

  async clickRoadmapCardByName(name: string): Promise<void> {
    const card = this.getRoadmapCardByName(name);
    await this.click(card);
  }

  async getRoadmapCardText(index: number): Promise<string> {
    const card = this.getRoadmapCard(index);
    return await this.getText(card);
  }

  async search(searchText: string): Promise<void> {
    await this.fill(this.searchInput, searchText);
    // Wait for debounce to complete
    await this.waitForDebounce();
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
    await this.waitForDebounce();
  }

  async selectCategory(category: string): Promise<void> {
    await this.click(this.categoryFilter);
    await this.waitForDropdownState(true);
    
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
      await option.waitFor({ state: 'visible', timeout: 3000 });
      await this.click(option);
    }
    
    await this.waitForDropdownState(false);
  }

  async clearCategoryFilter(): Promise<void> {
    await this.selectCategory('All');
  }

  async openTagFilter(): Promise<void> {
    await this.waitForRoadmapsLoad();
    await this.waitForFiltersReady();
    
    // Find filter section first
    const filterSection = this.page.locator('.roadmap-list-filters');
    const hasFilterSection = await filterSection.count() > 0;
    if (!hasFilterSection) {
      throw new Error('Filter section not found on page');
    }
    
    // Try to find and click the tag filter using multiple strategies within filter section
    const selectors = [
      filterSection.locator('.tags-select-display').first(),
      filterSection.locator('.tags-dropdown-trigger').first(),
      filterSection.getByText('Tags', { exact: false }).first(),
      filterSection.locator('.ant-dropdown-trigger').filter({ has: this.page.locator('.tags-select-display') }).first(),
      // Fallback: try to find any clickable element containing "Tags"
      filterSection.locator('*:has-text("Tags")').first()
    ];
    
    let clicked = false;
    for (const locator of selectors) {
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
              try {
                await locator.waitFor({ state: 'visible', timeout: 3000 });
                const stillDisabled = await locator.isDisabled().catch(() => true);
                if (!stillDisabled) {
                  await this.click(locator);
                  clicked = true;
                  break;
                }
              } catch {
                // Element still disabled
              }
            }
          }
        }
      } catch {
        continue;
      }
    }
    
    if (!clicked) {
      throw new Error('Could not find or click tag filter element. Tried multiple selectors within filter section.');
    }
    
    await this.waitForDropdownState(true);
  }

  async selectTag(tag: string): Promise<void> {
    if (!(await this.isTagDropdownOpen())) {
      await this.openTagFilter();
      await this.waitForDropdownState(true);
    }
    
    const tagOption = this.page.locator('.tag-item')
      .filter({ hasText: new RegExp(tag, 'i') })
      .first();
    
    await tagOption.waitFor({ state: 'visible', timeout: 3000 });
    await this.click(tagOption);
    await this.page.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
  }

  async applyFilters(): Promise<void> {
    if (await this.filterButton.isVisible({ timeout: 2000 })) {
      await this.click(this.filterButton);
      await this.waitForRoadmapsLoad();
    }
  }

  async isLoading(): Promise<boolean> {
    return await this.isVisible(this.loadingSpinner);
  }

  async hasError(): Promise<boolean> {
    return await this.isVisible(this.errorAlert);
  }

  async getErrorMessage(): Promise<string> {
    try {
      await this.errorAlert.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.errorAlert);
    } catch {
      return '';
    }
  }

  async isEmpty(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    return await this.isVisible(this.emptyState);
  }

  async getEmptyStateMessage(): Promise<string> {
    try {
      await this.emptyState.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.emptyState);
    } catch {
      return '';
    }
  }

  async hasPagination(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    return await this.isVisible(this.pagination);
  }

  async getPaginationInfo(): Promise<string> {
    try {
      await this.paginationInfo.waitFor({ state: 'visible', timeout: 5000 });
      return await this.getText(this.paginationInfo);
    } catch {
      return '';
    }
  }

  async goToPage(pageNumber: number): Promise<void> {
    if (await this.hasPagination()) {
      const pageButton = this.page.locator('.ant-pagination-item').filter({ hasText: pageNumber.toString() });
      await this.click(pageButton);
      await this.waitForRoadmapsLoad();
    }
  }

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

  async getAllRoadmapNames(): Promise<string[]> {
    await this.waitForRoadmapsLoad();
    const count = await this.getRoadmapCount();
    const names: string[] = [];

    for (let i = 0; i < count; i++) {
      const card = this.getRoadmapCard(i);
      const text = await this.getText(card);
      const lines = text.split('\n').filter(line => line.trim());
      if (lines.length > 0 && lines[0]) {
        names.push(lines[0].trim());
      }
    }

    return names;
  }

  async getSearchValue(): Promise<string> {
    return await this.searchInput.inputValue();
  }

  async verifyAllRoadmapsContainSearchTerm(searchTerm: string): Promise<boolean> {
    const names = await this.getAllRoadmapNames();
    if (names.length === 0) return true;
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    return names.every(name => name.toLowerCase().includes(lowerSearchTerm));
  }

  async verifyAllRoadmapsInCategory(category: string): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    const count = await this.getRoadmapCount();
    if (count === 0) return true;
    
    const lowerCategory = category.toLowerCase();
    for (let i = 0; i < count; i++) {
      const card = this.getRoadmapCard(i);
      const text = await this.getText(card);
      if (!text.toLowerCase().includes(lowerCategory)) {
        return false;
      }
    }
    return true;
  }

  async hasCategoryFilter(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    return await this.isVisible(this.categoryFilter);
  }

  async getAvailableCategories(): Promise<string[]> {
    if (!(await this.hasCategoryFilter())) {
      return [];
    }

    try {
      await this.click(this.categoryFilter);
      await this.waitForDropdownState(true);
      
      const options = this.page.locator('.ant-select-item-option-content');
      await options.first().waitFor({ state: 'visible', timeout: 3000 });
      const count = await options.count();
      const categories: string[] = ['All'];
      
      for (let i = 0; i < count; i++) {
        const option = options.nth(i);
        const text = await this.getText(option);
        if (text && text.trim() && text.trim() !== 'All') {
          categories.push(text.trim());
        }
      }
      
      await this.page.keyboard.press('Escape');
      await this.waitForDropdownState(false);
      
      return categories;
    } catch {
      return [];
    }
  }

  async hasTagFilter(): Promise<boolean> {
    await this.waitForRoadmapsLoad();
    await this.waitForFiltersReady();
    
    const filterSection = this.page.locator('.roadmap-list-filters');
    const hasFilterSection = await filterSection.count() > 0;
    if (!hasFilterSection) {
      return false;
    }
    
    const selectors = [
      filterSection.locator('.tags-select-display'),
      filterSection.locator('.tags-dropdown-trigger'),
      filterSection.getByText('Tags', { exact: false }),
      filterSection.locator('.ant-dropdown-trigger').filter({ has: this.page.locator('.tags-select-display') }),
      filterSection.locator('*:has-text("Tags")').first(),
    ];
    
    for (const element of selectors) {
      try {
        const count = await element.count();
        if (count > 0) {
          const isVisible = await element.first().isVisible().catch(() => false);
          if (isVisible) {
            return true;
          }
          const isAttached = await element.first().evaluate((el) => {
            if (el instanceof HTMLElement) {
              return el.offsetParent !== null || window.getComputedStyle(el).display !== 'none';
            }
            return window.getComputedStyle(el).display !== 'none';
          }).catch(() => false);
          if (isAttached) {
            return true;
          }
        }
      } catch {
        continue;
      }
    }
    
    return false;
  }

  async isTagDropdownOpen(): Promise<boolean> {
    try {
      const dropdown = this.page.locator('.tags-dropdown-content');
      return await this.isVisible(dropdown);
    } catch {
      return false;
    }
  }

  async getAvailableTags(): Promise<string[]> {
    if (!(await this.hasTagFilter())) {
      return [];
    }

    try {
      // Open tag filter if not already open
      if (!(await this.isTagDropdownOpen())) {
        await this.openTagFilter();
        await this.waitForDropdownState(true);
      }
      
      // Get all tag elements from the dropdown
      const tagElements = this.page.locator('.tag-item');
      try {
        await tagElements.first().waitFor({ state: 'visible', timeout: 3000 });
      } catch {
        // No tags available
        return [];
      }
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
      await this.waitForDropdownState(true);
    }
    
    try {
      // Find and click the "Clear all" button
      const clearAllButton = this.page.locator('.tags-clear-all')
        .or(this.page.getByRole('button', { name: /clear all/i }));
      
      if (await this.isVisible(clearAllButton)) {
        await this.click(clearAllButton);
        await this.page.waitForLoadState('networkidle', { timeout: 1000 }).catch(() => {});
      }
    } catch {
      // If clear all button is not visible, it might mean no tags are selected
      // In that case, do nothing
    }
  }

  /**
   * Reset all filters to default state
   */
  async resetAllFilters(): Promise<void> {
    await this.clearSearch();
    await this.selectCategory('All');
    const hasTagFilter = await this.hasTagFilter();
    if (hasTagFilter) {
      await this.clearAllTags();
    }
    await this.applyFilters();
    await this.waitForRoadmapsLoad();
  }
}

