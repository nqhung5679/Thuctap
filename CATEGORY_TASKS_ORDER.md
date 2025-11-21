# Thứ Tự Thực Hiện Các Task Category

Dựa trên ERD và cấu trúc codebase hiện tại, đây là thứ tự logic để thực hiện các task Category.

---

## 📋 Tổng Quan Các Task

- **53FE**: Xây dựng màn hình danh sách Category trong User-Roadmap (filter Roadmap theo Category)
- **54FE**: Xây dựng màn hình danh sách Category (table, phân trang, hành động cơ bản)
- **55FE**: Xây dựng form tạo mới Category và gọi API Create Category
- **56FE**: Xây dựng chức năng chỉnh sửa Category và gọi API Update Category
- **57FE**: Xây dựng chức năng xoá Category và gọi API Delete Category
- **58FE**: Tích hợp xử lý loading, error và hiển thị thông báo thành công/thất bại cho các thao tác Category

---

## 🎯 Thứ Tự Thực Hiện Đề Xuất

### **BƯỚC 1: Thiết Lập Cơ Sở Hạ Tầng** ⚙️
**Mục đích:** Tạo foundation cho tất cả các task sau

#### 1.1. Tạo Types & Interfaces
- Tạo file `src/features/category/types.ts`
- Định nghĩa interfaces:
  - `Category` - Interface cho Category entity
  - `CategoryCreateRequest` - Request body cho create
  - `CategoryUpdateRequest` - Request body cho update
  - `CategoryListResponse` - Response cho list với pagination
  - `CategoryFilters` - Filters cho list

#### 1.2. Cập Nhật Constants
- Thêm Category endpoints vào `src/shared/constants/index.ts`:
  ```typescript
  CATEGORY: {
    LIST: '/api/categories',
    CREATE: '/api/categories',
    UPDATE: '/api/categories/:id',
    DELETE: '/api/categories/:id',
    GET_BY_ID: '/api/categories/:id',
  }
  ```

#### 1.3. Tạo Category Service
- Tạo file `src/features/category/services/categoryService.ts`
- Implement các hàm:
  - `getCategories(params?)` - GET list với pagination & filters
  - `getCategoryById(id)` - GET by ID
  - `createCategory(data)` - POST create
  - `updateCategory(id, data)` - PUT update
  - `deleteCategory(id)` - DELETE
- Tạo file `src/features/category/services/index.ts` để export

**Lý do:** Cần có service layer trước khi xây dựng UI components

---

### **BƯỚC 2: Xây Dựng Danh Sách Category (54FE)** 📋
**Mục đích:** Tạo màn hình quản lý Category với table và phân trang

#### 2.1. Tạo CategoryList Component
- Tạo file `src/features/category/components/CategoryList.tsx`
- Implement:
  - Table hiển thị danh sách categories
  - Pagination
  - Search/Filter
  - Action buttons (Edit, Delete) cho mỗi row
  - Button "Create New" để mở form tạo mới

#### 2.2. Tạo CategoryList Container/Page
- Tạo file `src/features/category/components/CategoryPage.tsx` (nếu cần)
- Hoặc tích hợp trực tiếp vào routing

#### 2.3. Tích hợp Loading & Error States
- Sử dụng `LoadingState`, `ErrorState` từ shared components
- Sử dụng `useFormError` hook để xử lý errors

**Lý do:** Cần có danh sách trước để:
- Test API endpoints
- Hiển thị dữ liệu sau khi create/update
- Có context để thực hiện edit/delete

**Dependencies:** BƯỚC 1 (Service layer)

---

### **BƯỚC 3: Xây Dựng Form Tạo Mới (55FE)** ➕
**Mục đích:** Tạo form để thêm Category mới

#### 3.1. Tạo CategoryForm Component
- Tạo file `src/features/category/components/CategoryForm.tsx`
- Implement form với:
  - Input cho `name` (required)
  - TextArea cho `description` (optional)
  - Validation rules
  - Submit button

#### 3.2. Tạo CategoryCreateModal hoặc CategoryCreatePage
- Option 1: Modal/Drawer để mở form
- Option 2: Separate page/route
- Gọi `createCategory()` từ service
- Sau khi thành công: refresh danh sách, đóng modal, hiển thị success message

#### 3.3. Tích hợp vào CategoryList
- Thêm button "Create New" vào CategoryList
- Mở form khi click

**Lý do:** Cần có form create trước khi có edit (có thể tái sử dụng form)

**Dependencies:** BƯỚC 1, BƯỚC 2

---

### **BƯỚC 4: Xây Dựng Chức Năng Chỉnh Sửa (56FE)** ✏️
**Mục đích:** Cho phép chỉnh sửa Category đã có

#### 4.1. Refactor CategoryForm để hỗ trợ Edit Mode
- Thêm prop `initialValues` và `mode: 'create' | 'edit'`
- Pre-fill form khi ở edit mode
- Thay đổi title/submit button text theo mode

#### 4.2. Tạo CategoryEditModal hoặc CategoryEditPage
- Load category data khi mở
- Gọi `updateCategory()` từ service
- Sau khi thành công: refresh danh sách, đóng modal, hiển thị success message

#### 4.3. Tích hợp vào CategoryList
- Thêm button "Edit" vào mỗi row trong table
- Mở form với data của category đó

**Lý do:** Cần có create form trước để tái sử dụng

**Dependencies:** BƯỚC 1, BƯỚC 2, BƯỚC 3

---

### **BƯỚC 5: Xây Dựng Chức Năng Xóa (57FE)** 🗑️
**Mục đích:** Cho phép xóa Category

#### 5.1. Tạo Delete Confirmation
- Sử dụng Ant Design `Modal.confirm()` hoặc custom confirmation dialog
- Hiển thị tên category sẽ bị xóa
- Warning message về hậu quả (nếu có roadmaps liên quan)

#### 5.2. Implement Delete Handler
- Gọi `deleteCategory(id)` từ service
- Sau khi thành công: refresh danh sách, hiển thị success message
- Xử lý error nếu category đang được sử dụng

#### 5.3. Tích hợp vào CategoryList
- Thêm button "Delete" vào mỗi row
- Mở confirmation dialog khi click

**Lý do:** Cần có danh sách để hiển thị delete button

**Dependencies:** BƯỚC 1, BƯỚC 2

---

### **BƯỚC 6: Tích Hợp Filter Category vào Roadmap (53FE)** 🔍
**Mục đích:** Cho phép filter Roadmap theo Category

#### 6.1. Cập Nhật RoadmapList Component
- File: `src/features/roadmap/components/RoadmapList.tsx`
- Thay thế hardcoded categories bằng API call
- Gọi `getCategories()` để lấy danh sách categories thực tế
- Update filter dropdown với data từ API

#### 6.2. Cập Nhật Roadmap Service (nếu cần)
- Thêm filter parameter `categoryId` vào `getRoadmaps()`
- Gọi API với filter khi user chọn category

#### 6.3. Tích Hợp Loading State
- Hiển thị loading khi fetch categories
- Xử lý error nếu không load được categories

**Lý do:** Cần có Category service và danh sách categories trước

**Dependencies:** BƯỚC 1, BƯỚC 2

---

### **BƯỚC 7: Hoàn Thiện Error & Loading Handling (58FE)** ✅
**Mục đích:** Đảm bảo tất cả operations có loading/error/success states

#### 7.1. Review và Cải Thiện Loading States
- Đảm bảo tất cả API calls có loading indicator
- Sử dụng `LoadingState` component từ shared

#### 7.2. Review và Cải Thiện Error Handling
- Sử dụng `useFormError` hook thống nhất
- Hiển thị error messages rõ ràng
- Xử lý các error cases:
  - Network errors
  - Validation errors
  - Server errors (400, 401, 403, 404, 500)
  - Business logic errors (category đang được sử dụng)

#### 7.3. Review và Cải Thiện Success Messages
- Hiển thị success message sau mỗi operation:
  - Create: "Category created successfully"
  - Update: "Category updated successfully"
  - Delete: "Category deleted successfully"
- Auto-dismiss sau vài giây

#### 7.4. Testing
- Test tất cả flows:
  - Create category
  - Edit category
  - Delete category
  - Filter roadmaps by category
  - Error scenarios

**Lý do:** Cần hoàn thiện sau khi tất cả features đã được implement

**Dependencies:** Tất cả các bước trước

---

## 📊 Sơ Đồ Dependencies

```
BƯỚC 1: Infrastructure (Types, Constants, Service)
    ↓
    ├─→ BƯỚC 2: CategoryList (54FE)
    │       ↓
    │       ├─→ BƯỚC 3: Create Form (55FE)
    │       │       ↓
    │       │       └─→ BƯỚC 4: Edit Form (56FE)
    │       │
    │       └─→ BƯỚC 5: Delete (57FE)
    │
    └─→ BƯỚC 6: Filter Roadmap (53FE)
            ↓
            └─→ BƯỚC 7: Error/Loading Handling (58FE)
```

---

## 🗓️ Timeline Đề Xuất

### Phase 1: Foundation (1-2 ngày)
- ✅ BƯỚC 1: Infrastructure setup

### Phase 2: Core Features (2-3 ngày)
- ✅ BƯỚC 2: CategoryList (54FE)
- ✅ BƯỚC 3: Create Form (55FE)
- ✅ BƯỚC 4: Edit Form (56FE)
- ✅ BƯỚC 5: Delete (57FE)

### Phase 3: Integration & Polish (1-2 ngày)
- ✅ BƯỚC 6: Filter Roadmap (53FE)
- ✅ BƯỚC 7: Error/Loading Handling (58FE)

**Tổng thời gian ước tính:** 4-7 ngày

---

## 📝 Checklist Chi Tiết

### BƯỚC 1: Infrastructure
- [ ] Tạo `src/features/category/types.ts`
- [ ] Tạo `src/features/category/services/categoryService.ts`
- [ ] Tạo `src/features/category/services/index.ts`
- [ ] Cập nhật `src/shared/constants/index.ts` với Category endpoints
- [ ] Test API calls với Postman/Thunder Client

### BƯỚC 2: CategoryList (54FE)
- [ ] Tạo `src/features/category/components/CategoryList.tsx`
- [ ] Implement table với Ant Design Table
- [ ] Implement pagination
- [ ] Implement search/filter
- [ ] Thêm action buttons (Edit, Delete)
- [ ] Thêm button "Create New"
- [ ] Tích hợp loading state
- [ ] Tích hợp error state
- [ ] Tạo route trong App.tsx (nếu cần)

### BƯỚC 3: Create Form (55FE)
- [ ] Tạo `src/features/category/components/CategoryForm.tsx`
- [ ] Implement form với validation
- [ ] Tạo modal/drawer/page cho create
- [ ] Gọi `createCategory()` API
- [ ] Refresh list sau khi create thành công
- [ ] Hiển thị success message
- [ ] Xử lý errors

### BƯỚC 4: Edit Form (56FE)
- [ ] Refactor CategoryForm để hỗ trợ edit mode
- [ ] Tạo modal/drawer/page cho edit
- [ ] Load category data khi mở
- [ ] Gọi `updateCategory()` API
- [ ] Refresh list sau khi update thành công
- [ ] Hiển thị success message
- [ ] Xử lý errors

### BƯỚC 5: Delete (57FE)
- [ ] Tạo delete confirmation dialog
- [ ] Implement delete handler
- [ ] Gọi `deleteCategory()` API
- [ ] Refresh list sau khi delete thành công
- [ ] Hiển thị success message
- [ ] Xử lý errors (category đang được sử dụng)

### BƯỚC 6: Filter Roadmap (53FE)
- [ ] Cập nhật `RoadmapList.tsx`
- [ ] Gọi `getCategories()` để load categories
- [ ] Update filter dropdown với real data
- [ ] Implement filter logic
- [ ] Tích hợp loading state
- [ ] Xử lý errors

### BƯỚC 7: Error/Loading Handling (58FE)
- [ ] Review tất cả loading states
- [ ] Review tất cả error handling
- [ ] Review tất cả success messages
- [ ] Test error scenarios
- [ ] Test loading states
- [ ] Test success flows

---

## 🎯 Lưu Ý Quan Trọng

1. **Tái Sử Dụng Components:**
   - Sử dụng shared components đã tạo (FormCard, SubmitButton, etc.)
   - Tái sử dụng CategoryForm cho cả create và edit

2. **Consistency:**
   - Follow cấu trúc codebase hiện tại
   - Sử dụng cùng patterns như auth features
   - Sử dụng `useFormError` hook cho error handling

3. **Testing:**
   - Test từng bước một
   - Test error cases
   - Test edge cases (empty list, network errors, etc.)

4. **Performance:**
   - Implement pagination đúng cách
   - Cache categories nếu cần
   - Optimize re-renders

---

**Ngày tạo:** 2024
**Phiên bản:** 1.0.0

