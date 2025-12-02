# Báo cáo API Backend chưa được kết nối với Frontend

## Tổng quan
Tài liệu này liệt kê các API endpoint có trong backend nhưng chưa được tích hợp vào frontend.

---

## 🔴 API CHƯA ĐƯỢC KẾT NỐI

### 1. Authentication & Account

#### ❌ `/api/users/forgot-password` (POST)
- **Backend**: Có trong `ApiAuthController` (cần kiểm tra lại)
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.AUTH.FORGOT_PASSWORD`
  - ❌ Chưa có service function trong `authService.ts`
  - ✅ Có component `ForgotPasswordForm.tsx` nhưng chưa tích hợp API

#### ❌ `/api/users/reset-password` (POST)
- **Backend**: Cần kiểm tra lại
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.AUTH.RESET_PASSWORD`
  - ❌ Chưa có service function trong `authService.ts`

---

### 2. Roadmap

#### ❌ `/api/roadmaps/filter` (GET)
- **Backend**: ✅ Có trong `ApiRoadmapController.java`
  ```java
  @GetMapping("/filter")
  public ResponseEntity<ApiResponse<Page<RoadmapResponse>>> filterRoadmaps(
      @RequestParam(required = false) Long category,
      @RequestParam(required = false) List<Long> tags,
      @ParameterObject Pageable pageable)
  ```
- **Frontend**: 
  - ❌ Chưa có trong `API_ENDPOINTS.ROADMAP`
  - ❌ Chưa có service function trong `roadmapService.ts`
- **Ghi chú**: Frontend hiện đang filter client-side, nên chuyển sang dùng API này

#### ❌ `/api/roadmaps/:id` (GET)
- **Backend**: ❌ **KHÔNG CÓ** API này trong backend
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.ROADMAP.GET_BY_ID`
  - ✅ Có function `getRoadmapById()` trong `roadmapService.ts`
  - ⚠️ **LƯU Ý**: API này không tồn tại ở backend, cần xóa hoặc backend cần implement

#### ❌ `/api/roadmaps/:id/json` (GET)
- **Backend**: ❌ **KHÔNG CÓ** API này trong backend
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.ROADMAP.GET_JSON`
  - ✅ Có function `getRoadmapJson()` trong `roadmapService.ts`
  - ⚠️ **LƯU Ý**: API này không tồn tại ở backend, cần xóa hoặc backend cần implement

#### ⚠️ `/api/roadmaps/search` (GET)
- **Backend**: ✅ Có trong `ApiRoadmapController.java` - `/api/roadmaps/search`
- **Frontend**: 
  - ❌ Endpoint sai: `API_ENDPOINTS.ROADMAP.SEARCH = '/api/search'` (thiếu `/roadmaps`)
  - ✅ Có function `searchRoadmaps()` nhưng dùng endpoint sai

---

### 3. Roadmap Builder

#### ❌ `/api/roadmaps/builder/{roadmapId}` (GET)
- **Backend**: ✅ Có trong `ApiRoadmapBuilderController.java`
  ```java
  @GetMapping
  public ResponseEntity<ApiResponse<BuilderResponse>> loadBuilder(@PathVariable Long roadmapId)
  ```
- **Frontend**: 
  - ❌ Chưa có trong `API_ENDPOINTS`
  - ❌ Chưa có service function
  - ⚠️ Frontend đang dùng mock data thay vì gọi API này

#### ❌ `/api/roadmaps/builder/{roadmapId}` (POST)
- **Backend**: ✅ Có trong `ApiRoadmapBuilderController.java`
  ```java
  @PostMapping
  public ResponseEntity<ApiResponse<BuilderResponse>> createBuilder(
      @PathVariable Long roadmapId,
      @RequestBody BuilderCreateRequest request)
  ```
- **Frontend**: 
  - ❌ Chưa có trong `API_ENDPOINTS`
  - ❌ Chưa có service function

#### ❌ `/api/roadmaps/builder/{roadmapId}` (PUT)
- **Backend**: ✅ Có trong `ApiRoadmapBuilderController.java`
  ```java
  @PutMapping
  public ResponseEntity<ApiResponse<BuilderResponse>> updateBuilder(
      @PathVariable Long roadmapId,
      @RequestBody BuilderUpdateRequest request)
  ```
- **Frontend**: 
  - ❌ Chưa có trong `API_ENDPOINTS`
  - ❌ Chưa có service function

---

### 4. Tag

#### ❌ `/api/tags/:id` (GET)
- **Backend**: ❌ **KHÔNG CÓ** API này trong backend
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.TAG.GET_BY_ID`
  - ✅ Có function `getTagById()` trong `tagService.ts`
  - ⚠️ **LƯU Ý**: API này không tồn tại ở backend, cần xóa hoặc backend cần implement

#### ❌ `/api/tags` (POST) - Create Tag
- **Backend**: ❌ **KHÔNG CÓ** API này trong backend (chỉ có web controller)
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.TAG.CREATE`
  - ❌ Chưa có service function

#### ❌ `/api/tags/:id` (PUT) - Update Tag
- **Backend**: ❌ **KHÔNG CÓ** API này trong backend (chỉ có web controller)
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.TAG.UPDATE`
  - ❌ Chưa có service function

#### ❌ `/api/tags/:id` (DELETE) - Delete Tag
- **Backend**: ❌ **KHÔNG CÓ** API này trong backend (chỉ có web controller)
- **Frontend**: 
  - ✅ Có trong `API_ENDPOINTS.TAG.DELETE`
  - ❌ Chưa có service function

---

## ✅ API ĐÃ ĐƯỢC KẾT NỐI

### Authentication & Account
- ✅ `/api/users/login` (POST)
- ✅ `/api/users/register` (POST)
- ✅ `/api/users/logout` (POST)
- ✅ `/api/users/refresh-login` (POST)
- ✅ `/api/users/profile` (GET)
- ✅ `/api/users/change-password` (POST)

### Roadmap
- ✅ `/api/roadmaps` (GET) - List roadmaps

### Tag
- ✅ `/api/tags` (GET) - List tags

### Category
- ✅ `/api/categories` (GET) - List categories

---

## 📋 TÓM TẮT

### Cần tích hợp ngay:
1. **Roadmap Builder APIs** (3 endpoints) - Quan trọng nhất
   - GET `/api/roadmaps/builder/{roadmapId}` - Load builder
   - POST `/api/roadmaps/builder/{roadmapId}` - Create builder
   - PUT `/api/roadmaps/builder/{roadmapId}` - Update builder

2. **Roadmap Filter API**
   - GET `/api/roadmaps/filter` - Filter roadmaps (thay thế client-side filtering)

3. **Fix Search Endpoint**
   - Sửa `/api/search` thành `/api/roadmaps/search`

### Cần xóa hoặc backend implement:
1. `/api/roadmaps/:id` (GET) - Không có trong backend
2. `/api/roadmaps/:id/json` (GET) - Không có trong backend
3. `/api/tags/:id` (GET) - Không có trong backend

### Cần kiểm tra lại:
1. `/api/users/forgot-password` (POST) - Cần xác nhận backend có API này không
2. `/api/users/reset-password` (POST) - Cần xác nhận backend có API này không

---

## 🎯 Độ ưu tiên

1. **Cao**: Roadmap Builder APIs (3 endpoints)
2. **Trung bình**: Roadmap Filter API, Fix Search Endpoint
3. **Thấp**: Forgot/Reset Password (nếu backend có)
4. **Dọn dẹp**: Xóa các endpoint không tồn tại ở backend

