# Trạng thái kết nối API Backend - Frontend

## ✅ Đã kết nối

### 1. Authentication (ApiAuthController)
- ✅ POST `/api/users/login` - Login
- ✅ POST `/api/users/register` - Register
- ✅ POST `/api/users/logout` - Logout
- ✅ POST `/api/users/refresh-login` - Refresh token

### 2. Account (ApiAccountController)
- ✅ GET `/api/users/profile` - Get user profile
- ✅ POST `/api/users/change-password` - Change password
- ✅ POST `/api/users/upload-avatar` - Upload avatar

### 3. Roadmap (ApiRoadmapController)
- ✅ GET `/api/roadmaps` - List roadmaps
- ✅ GET `/api/roadmaps/search` - Search roadmaps
- ✅ GET `/api/roadmaps/{roadmapId}` - Get roadmap by ID (loadBuilder)
- ✅ GET `/api/roadmaps/{roadmapId}/builder` - Get roadmap builder data

### 4. Roadmap Builder (ApiRoadmapBuilderController)
- ✅ GET `/api/roadmaps/{roadmapId}/builder` - Load builder

### 5. Comments (ApiCommentController)
- ✅ POST `/api/comments` - Create comment
- ✅ PUT `/api/comments/{commentId}` - Update comment
- ✅ DELETE `/api/comments/{commentId}` - Delete comment
- ✅ GET `/api/comments` - Get comments

### 6. Tags (ApiTagController)
- ✅ GET `/api/tags` - List tags

### 7. Categories (ApiCategoryController)
- ✅ GET `/api/categories` - List categories

---

## ❌ Chưa kết nối

### 1. Roadmap Builder (ApiRoadmapBuilderController)
- ❌ PUT `/api/roadmaps/{roadmapId}/builder` - Save builder (update roadmap structure)
- ❌ POST `/api/roadmaps/{roadmapId}/builder/nodes/{nodeKey}/resources` - Add resources to node
- ❌ DELETE `/api/roadmaps/{roadmapId}/builder/nodes/{nodeKey}/resources/{resourceId}` - Remove resource from node
- ❌ POST `/api/roadmaps/{roadmapId}/builder/nodes/{nodeKey}/assessment/{assessmentId}/select` - Select assessment for node
- ❌ POST `/api/roadmaps/{roadmapId}/builder/nodes/{nodeKey}/roadmap-link/{linkRoadmapId}/select` - Select roadmap link for node
- ❌ POST `/api/roadmaps/{roadmapId}/builder/nodes/{nodeKey}/resources/create` - Create and link resource to node

### 2. Comments (ApiCommentController)
- ❌ POST `/api/comments/{commentId}/report` - Report comment
- ❌ GET `/api/comments/count/roadmap` - Count roadmap comments
- ❌ GET `/api/comments/count/node` - Count node comments
- ❌ GET `/api/comments/check-block` - Check if user is blocked from commenting

### 3. Roadmap (ApiRoadmapController)
- ❌ GET `/api/roadmaps/filter` - Filter roadmaps by category/tags
- ❌ GET `/api/roadmaps/{roadmapId}/nodes` - Get nodes by roadmap
- ❌ GET `/api/roadmaps/list-roadmaps-link` - Get list of roadmaps for linking

### 4. Sessions (ApiSessionController) - **HOÀN TOÀN CHƯA KẾT NỐI**
- ❌ POST `/api/roadmaps/{roadmapId}/sessions` - Create/start assessment session
- ❌ GET `/api/roadmaps/{roadmapId}/sessions/{sessionId}/exam` - Get exam page
- ❌ PATCH `/api/roadmaps/{roadmapId}/sessions/{sessionId}/progress` - Auto-save session progress
- ❌ POST `/api/roadmaps/{roadmapId}/sessions/{sessionId}/submit` - Submit session
- ❌ GET `/api/roadmaps/{roadmapId}/sessions/{sessionId}` - Get session result

### 5. Assessment (ApiAssessmentController) - **HOÀN TOÀN CHƯA KẾT NỐI**
- ❌ GET `/api/roadmaps/{roadmapId}/nodes/{nodeKey}/assessments` - Get assessments of a node

### 6. Auth (ApiAuthController)
- ❌ POST `/api/users/forgot-password` - Forgot password (có endpoint nhưng chưa có service)
- ❌ POST `/api/users/reset-password` - Reset password (có endpoint nhưng chưa có service)

---

## 📊 Tổng kết

- **Đã kết nối**: 15 endpoints
- **Chưa kết nối**: 18 endpoints
- **Tỷ lệ**: ~45% đã kết nối

### Ưu tiên kết nối:

1. **Cao** - Assessment & Session APIs (cần cho chức năng "Take assessment")
   - Tất cả endpoints trong ApiSessionController
   - GET assessments của node

2. **Trung bình** - Roadmap Builder APIs (cần cho builder mode)
   - Save builder
   - Add/remove resources
   - Select assessment/roadmap link

3. **Thấp** - Comment utilities
   - Report comment
   - Count comments
   - Check block status

4. **Thấp** - Roadmap utilities
   - Filter roadmaps
   - Get nodes list
   - Get roadmap links list






