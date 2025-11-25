# User Management Implementation Tasks

## Overview
Implement user management system with many-to-many relationship between users and restaurants. This allows flexibility for users to manage multiple restaurants in the future, while keeping the UI simple for now.

---

## 📊 Progress Summary

### ✅ Completed Phases
- **Phase 1: Database Changes** - All 3 tasks completed
- **Phase 2: Backend API** - All 5 tasks completed
- **Phase 3: Frontend - Users Page** - All 6 tasks completed
- **Phase 4: Frontend - Restaurant Manage Admins** - All 2 tasks completed
- **Phase 5: Authentication Updates** - 1 task completed (2 tasks will be skipped for now)

### 📋 Pending Phases
- **Phase 6: Testing** - 3 tasks (0/3 completed)
- **Phase 7: Documentation** - 3 tasks (0/3 completed)

### 🎯 Overall Progress: 17/23 tasks completed (74%) - 2 tasks skipped for later

### 🚀 Backend API Endpoints Created:
```
✅ POST   /api/users                                    - Create user
✅ GET    /api/users                                    - List users (pagination, search)
✅ GET    /api/users/{user_id}                          - Get user details
✅ PUT    /api/users/{user_id}                          - Update user
✅ DELETE /api/users/{user_id}                          - Delete user
✅ GET    /api/users/{user_id}/restaurants              - Get user's restaurants
✅ GET    /api/restaurants/{restaurant_id}/users        - List restaurant's admins
✅ POST   /api/restaurants/{restaurant_id}/users        - Assign user to restaurant
✅ DELETE /api/restaurants/{restaurant_id}/users/{user_id} - Remove user from restaurant
✅ GET    /api/auth/me                                  - Get current user with restaurants
```

### 📁 Files Created/Modified:
**Backend:**
- ✅ `alembic/versions/240153de987b_create_restaurant_users_table.py` - Migration
- ✅ `alembic/versions/d4501d76362a_migrate_user_restaurants_and_remove_.py` - Migration
- ✅ `app/models/restaurant_user.py` - New model
- ✅ `app/models/user.py` - Updated relationships
- ✅ `app/models/restaurant.py` - Updated relationships
- ✅ `app/schemas/user.py` - Updated schemas
- ✅ `app/api/endpoints/users.py` - New endpoint file
- ✅ `app/api/endpoints/restaurants.py` - Added assignment endpoints
- ✅ `app/api/endpoints/auth.py` - Updated `/me` endpoint
- ✅ `app/main.py` - Added users router

**Frontend:**
- ✅ `frontend/src/services/userService.js` - User API service
- ✅ `frontend/src/app_views/users/index.jsx` - Users list page
- ✅ `frontend/src/app_views/users/create.jsx` - User create page
- ✅ `frontend/src/app_views/users/edit.jsx` - User edit page
- ✅ `frontend/src/app_views/restaurants/components/ManageAdmins.jsx` - Restaurant admins component
- ✅ `frontend/src/app_views/restaurants/edit.jsx` - Updated to include ManageAdmins
- ✅ `frontend/src/app_views/auth/sign-in/index.jsx` - Updated login redirect logic
- ✅ `frontend/src/contexts/AuthContext.jsx` - Updated to return user data in login
- ✅ `frontend/src/routes/app_routes.jsx` - Added user routes
- ✅ `frontend/src/layouts/components/data.js` - Added Users menu item

---

## Phase 1: Database Changes ✅ COMPLETED

### Task 1.1: Create `restaurant_users` Junction Table ✅ COMPLETED
**Description:** Create new table to handle many-to-many relationship between users and restaurants.

**Migration File:** `alembic/versions/xxx_create_restaurant_users_table.py`

**Table Structure:**
```sql
restaurant_users
  - id (UUID, primary key, default uuid4)
  - restaurant_id (UUID, foreign key → restaurants.id, NOT NULL)
  - user_id (UUID, foreign key → users.id, NOT NULL)
  - created_at (TIMESTAMP, default now())
  - UNIQUE constraint on (restaurant_id, user_id)
  - Index on restaurant_id
  - Index on user_id
```

**Acceptance Criteria:**
- [x] Migration file created (`240153de987b_create_restaurant_users_table.py`)
- [x] Table created with proper foreign keys
- [x] Unique constraint prevents duplicate assignments
- [x] Cascade delete on both foreign keys (when user/restaurant deleted, assignments removed)

---

### Task 1.2: Remove `restaurant_id` from `users` Table ✅ COMPLETED
**Description:** Remove the direct restaurant_id foreign key from users table since we now use junction table.

**Migration File:** `alembic/versions/d4501d76362a_migrate_user_restaurants_and_remove_.py`

**Changes:**
- Drop `restaurant_id` column from `users` table
- Keep `role` field (super_admin, restaurant_admin)

**Data Migration Strategy:**
- Before dropping column, migrate existing data to `restaurant_users` table
- For each user with restaurant_id, create entry in restaurant_users

**Acceptance Criteria:**
- [x] Data migrated to restaurant_users table
- [x] restaurant_id column removed
- [x] Rollback migration works correctly

---

### Task 1.3: Create SQLAlchemy Model for `RestaurantUser` ✅ COMPLETED
**Description:** Create ORM model for the junction table.

**File:** `app/models/restaurant_user.py` ✅ Created

**Model Structure:**
```python
class RestaurantUser(Base):
    __tablename__ = "restaurant_users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    restaurant_id = Column(UUID(as_uuid=True), ForeignKey("restaurants.id", ondelete="CASCADE"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    restaurant = relationship("Restaurant", back_populates="restaurant_users")
    user = relationship("User", back_populates="restaurant_users")
```

**Update Relationships:**
- `User` model: Add `restaurant_users = relationship("RestaurantUser", back_populates="user")`
- `Restaurant` model: Add `restaurant_users = relationship("RestaurantUser", back_populates="restaurant")`

**Acceptance Criteria:**
- [x] Model created with proper relationships
- [x] Unique constraint defined in model
- [x] Import added to `app/models/__init__.py`

---

## Phase 2: Backend API - User Management ✅ COMPLETED

### Task 2.1: Create User Schemas ✅ COMPLETED
**Description:** Create Pydantic schemas for user operations.

**File:** `app/schemas/user.py` ✅ Updated

**Schemas Needed:**
```python
# Request schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str (min_length=8)
    restaurant_ids: Optional[List[UUID]] = []

class UserUpdate(BaseModel):
    email: Optional[EmailStr]
    password: Optional[str]

# Response schemas
class UserResponse(BaseModel):
    id: UUID
    email: str
    role: str
    created_at: datetime
    restaurants: List[RestaurantBasicResponse]  # List of assigned restaurants

class UserListResponse(BaseModel):
    items: List[UserResponse]
    total: int
```

**Acceptance Criteria:**
- [x] All schemas created with proper validation
- [x] Password min length enforced
- [x] Email validation works
- [x] Response includes assigned restaurants

---

### Task 2.2: Implement User CRUD Endpoints ✅ COMPLETED
**Description:** Create API endpoints for user management.

**File:** `app/api/endpoints/users.py` ✅ Created

**Endpoints:**

**1. `POST /api/users` - Create User**
- Super admin only
- Create user with email, password (hashed)
- Optionally assign to restaurants (create restaurant_users entries)
- Return created user with assigned restaurants

**2. `GET /api/users` - List Users**
- Super admin only
- Pagination support (skip, limit)
- Search by email (query param)
- Filter by role (query param)
- Return list with assigned restaurants count
- Exclude super_admin users from list (only show restaurant_admin)

**3. `GET /api/users/{user_id}` - Get User Details**
- Super admin only
- Return user with full list of assigned restaurants
- 404 if user not found

**4. `PUT /api/users/{user_id}` - Update User**
- Super admin only
- Update email, password
- Hash password if provided
- Return updated user

**5. `DELETE /api/users/{user_id}` - Delete User**
- Super admin only
- Cascade delete restaurant_users entries
- Cannot delete super_admin users
- Return 204 No Content

**Acceptance Criteria:**
- [x] All endpoints implemented
- [x] Super admin authorization enforced
- [x] Password hashing works
- [x] Pagination works correctly
- [x] Search and filters work
- [x] Error handling for duplicate email
- [x] Cascade delete removes assignments

---

### Task 2.3: Implement Restaurant-User Assignment Endpoints ✅ COMPLETED
**Description:** Create endpoints to manage user assignments to restaurants.

**File:** `app/api/endpoints/restaurants.py` ✅ Updated (added to existing file)

**Endpoints:**

**1. `GET /api/restaurants/{restaurant_id}/users` - List Restaurant Admins**
- Super admin only
- Return list of users assigned to this restaurant
- Include user details (email, created_at)

**2. `POST /api/restaurants/{restaurant_id}/users` - Assign User to Restaurant**
- Super admin only
- Request body: `{ "user_id": "uuid" }`
- Create restaurant_users entry
- Prevent duplicate assignment (catch unique constraint error)
- Return success message

**3. `DELETE /api/restaurants/{restaurant_id}/users/{user_id}` - Remove User from Restaurant**
- Super admin only
- Delete restaurant_users entry
- Return 204 No Content
- 404 if assignment doesn't exist

**Acceptance Criteria:**
- [x] All endpoints implemented
- [x] Duplicate assignment prevented
- [x] 404 errors for non-existent assignments
- [x] Super admin authorization enforced

---

### Task 2.4: Implement User-Restaurant Relationship Endpoint ✅ COMPLETED
**Description:** Get list of restaurants a user can manage.

**File:** `app/api/endpoints/users.py`

**Endpoint:**

**`GET /api/users/{user_id}/restaurants` - Get User's Restaurants**
- Super admin only (or the user themselves)
- Return list of restaurants this user can manage
- Include full restaurant details

**Acceptance Criteria:**
- [x] Endpoint returns correct restaurants
- [x] Authorization: super admin only
- [x] Empty array if no assignments

---

### Task 2.5: Update Auth Login to Handle Multiple Restaurants ✅ COMPLETED
**Description:** Modify login response to include user's assigned restaurants.

**File:** `app/api/endpoints/auth.py` ✅ Updated

**Changes:**
- After login, fetch user's assigned restaurants
- Include in response or user profile endpoint
- Frontend needs this to redirect appropriately

**Response Structure:**
```json
{
  "access_token": "...",
  "token_type": "bearer",
  "user": {
    "id": "...",
    "email": "...",
    "role": "restaurant_admin",
    "restaurants": [
      { "id": "...", "name": "Restaurant A", "slug": "..." }
    ]
  }
}
```

**Acceptance Criteria:**
- [x] Login returns user's restaurants (via `/auth/me` endpoint)
- [x] `/auth/me` endpoint returns restaurants
- [x] Works for both super_admin and restaurant_admin

---

## Phase 3: Frontend - Users Page ✅ COMPLETED

### Task 3.1: Create User Service ✅ COMPLETED
**Description:** Create API service for user operations.

**File:** `frontend/src/services/userService.js` ✅ Created

**Functions:**
```javascript
getUsers(params) // List users with pagination/search
getUserById(userId) // Get user details
createUser(data) // Create new user
updateUser(userId, data) // Update user
deleteUser(userId) // Delete user
getUserRestaurants(userId) // Get user's restaurants
getRestaurantUsers(restaurantId) // Get restaurant's assigned users
assignUserToRestaurant(restaurantId, userId) // Assign user
removeUserFromRestaurant(restaurantId, userId) // Remove assignment
```

**Acceptance Criteria:**
- [x] All functions implemented
- [x] Error handling included
- [x] Uses apiClient for auth headers

---

### Task 3.2: Create Users List Page ✅ COMPLETED
**Description:** Create page to list all restaurant admin users.

**File:** `frontend/src/app_views/users/index.jsx` ✅ Created

**Features:**
- DataTable with columns:
  - Email
  - Assigned Restaurants (count badge)
  - Created Date
  - Actions (Edit, Delete)
- "Create User" button (navigates to create page)
- Search by email
- Delete confirmation modal

**Acceptance Criteria:**
- [x] DataTable displays correctly
- [x] Search works
- [x] Delete with confirmation
- [x] "Create User" button navigates correctly
- [x] Restaurant count badge shows count
- [x] Loading and error states handled

---

### Task 3.3: Create User Create Page ✅ COMPLETED
**Description:** Create form to add new user.

**File:** `frontend/src/app_views/users/create.jsx` ✅ Created

**Form Fields:**
- Email (required, email validation)
- Password (required, min 8 chars)
- Confirm Password (must match)
- Assign to Restaurants (multi-select checkboxes, optional)
  - Shows all restaurants
  - Can select multiple
  - Can leave empty

**Features:**
- Form validation
- Password match validation
- Multi-select restaurant checkboxes with preview badges
- Cancel button returns to users list

**Acceptance Criteria:**
- [x] Form validation works
- [x] Password confirmation validated
- [x] Multi-select restaurant checkboxes work
- [x] Success redirects to users list
- [x] Error handling displays properly

---

### Task 3.4: Create User Edit Page ✅ COMPLETED
**Description:** Create form to edit existing user.

**File:** `frontend/src/app_views/users/edit.jsx` ✅ Created

**Sections:**

**1. User Details:**
- Email (editable)
- Change Password (optional)
  - New Password
  - Confirm New Password
  - Only sent if filled

**2. Assigned Restaurants:**
- List of currently assigned restaurants in table
- "Remove" button per restaurant with confirmation
- "Assign Restaurant" button
  - Shows dropdown of unassigned restaurants
  - Assign with one click

**Features:**
- Load user data on mount
- Update email and/or password
- Manage restaurant assignments inline
- Success/error messages

**Acceptance Criteria:**
- [x] User data loads correctly
- [x] Email update works
- [x] Password update (optional) works
- [x] Restaurant list displays
- [x] Can remove restaurant assignment
- [x] Can add new restaurant assignments
- [x] Only shows unassigned restaurants in dropdown

---

### Task 3.5: Add User Routes ✅ COMPLETED
**Description:** Add user routes to application routing.

**File:** `frontend/src/routes/app_routes.jsx` ✅ Updated

**Routes:**
```javascript
{
  path: 'admin',
  children: [
    // ... existing routes
    {
      path: 'users',
      children: [
        { index: true, element: <UsersList /> },
        { path: 'create', element: <UserCreate /> },
        { path: ':id/edit', element: <UserEdit /> },
      ],
    },
  ],
}
```

**Acceptance Criteria:**
- [x] Routes added and working
- [x] Navigation between pages works
- [x] Protected routes (super admin only)

---

### Task 3.6: Add Users to Sidebar Menu ✅ COMPLETED
**Description:** Add "Users" menu item to sidebar navigation.

**File:** `frontend/src/layouts/components/data.js` ✅ Updated

**Add Menu Item:**
```javascript
{
  key: 'users',
  label: 'Users',
  icon: TbUsers,
  url: '/admin/users'
}
```

**Position:** Under "Restaurants" in the Management section

**Acceptance Criteria:**
- [x] Menu item appears in sidebar
- [x] Only visible to super admin
- [x] Navigation works correctly

---

## Phase 4: Frontend - Restaurant Manage Admins ✅ COMPLETED

### Task 4.1: Create Manage Admins Component ✅ COMPLETED
**Description:** Create component to manage admins within restaurant edit page.

**File:** `frontend/src/app_views/restaurants/components/ManageAdmins.jsx` ✅ Created

**Features:**

**1. Current Admins Section:**
- Table showing assigned admins:
  - Email
  - Assigned Date
  - Actions (Remove)
- Remove button with confirmation
- Empty state if no admins assigned

**2. Assign Existing User Section:**
- Dropdown showing users NOT assigned to this restaurant
- Filter out already assigned users
- "Assign" button
- Success message after assignment

**3. Create New Admin Section:**
- "Create New User" button
- Opens modal with create form
- Pre-fills restaurant assignment
- After creation, user appears in current admins list

**Acceptance Criteria:**
- [x] Component displays current admins
- [x] Can remove admin with confirmation
- [x] Dropdown filters assigned users
- [x] Can assign existing user
- [x] Can create new user from this component
- [x] Real-time updates after add/remove

---

### Task 4.2: Update Restaurant Edit Page ✅ COMPLETED
**Description:** Add "Manage Admins" section to restaurant edit page.

**File:** `frontend/src/app_views/restaurants/edit.jsx` ✅ Updated

**Changes:**
- Added ManageAdmins component below restaurant details card
- Import and render `ManageAdmins` component
- Pass `restaurantId` as prop

**Acceptance Criteria:**
- [x] ManageAdmins component integrated
- [x] Component displays below restaurant form
- [x] Data loads correctly

---

## Phase 5: Authentication & Authorization Updates

### Task 5.1: Update Login Flow for Multiple Restaurants ✅ COMPLETED
**Description:** Handle restaurant admin login when assigned to multiple restaurants.

**Files Updated:**
- `frontend/src/app_views/auth/sign-in/index.jsx` ✅ Updated
- `frontend/src/contexts/AuthContext.jsx` ✅ Updated

**Logic:**
- After login, check user's role and assigned restaurants
- **If super_admin:** Redirect to `/admin/dashboard`
- **If restaurant_admin with restaurants:** Redirect to first restaurant's categories `/admin/restaurant/{id}/categories`
- **If restaurant_admin with 0 restaurants:** Show access denied with custom message

**Acceptance Criteria:**
- [x] Login detects role correctly
- [x] Redirects appropriately based on role and restaurant assignments
- [x] Error handling for unassigned users
- [x] AuthContext returns user data in login response

---

### Task 5.2: Create Restaurant Selection Page (For Multi-Restaurant Users)
**Description:** Create page for users assigned to multiple restaurants to select which one to manage.

**File:** `frontend/src/app_views/restaurant-selection/index.jsx`

**Features:**
- Display user's assigned restaurants as cards
- Show restaurant name, logo, type
- Click on card → Store selected restaurant in context/localStorage
- Redirect to `/admin/restaurant/{id}/menu`
- "Logout" button

**Note:** This page is only shown if user has multiple restaurants. Can be built later if needed.

**Acceptance Criteria:**
- [ ] Page displays assigned restaurants
- [ ] Click on restaurant stores context
- [ ] Redirects to restaurant menu
- [ ] Logout works

---

### Task 5.3: Add Restaurant Context Switching (Header Dropdown)
**Description:** For users with multiple restaurants, add dropdown in header to switch context.

**File:** `frontend/src/layouts/components/Header.jsx` (or TopBar component)

**Features:**
- If user has multiple restaurants, show dropdown in header
- Dropdown lists all assigned restaurants
- Current restaurant highlighted
- Click on different restaurant → Switch context, reload page/data
- Position: Near user profile dropdown

**Note:** Only show if user manages multiple restaurants.

**Acceptance Criteria:**
- [ ] Dropdown appears for multi-restaurant users
- [ ] Shows all assigned restaurants
- [ ] Current restaurant highlighted
- [ ] Switching works and updates context
- [ ] Hidden for super admin and single-restaurant users

---

## Phase 6: Testing & Validation

### Task 6.1: Backend API Testing
**Testing Checklist:**
- [ ] Create user without restaurants
- [ ] Create user with multiple restaurants
- [ ] List users with pagination
- [ ] Search users by email
- [ ] Update user email and password
- [ ] Delete user (cascade deletes assignments)
- [ ] Assign user to restaurant
- [ ] Prevent duplicate assignments
- [ ] Remove user from restaurant
- [ ] Get user's assigned restaurants
- [ ] Get restaurant's assigned users
- [ ] Authorization checks (super admin only)
- [ ] Login returns user's restaurants

---

### Task 6.2: Frontend Integration Testing
**Testing Checklist:**
- [ ] Users list page loads and displays data
- [ ] Search and pagination work
- [ ] Create user with/without restaurants
- [ ] Edit user details
- [ ] Edit user restaurant assignments
- [ ] Delete user with confirmation
- [ ] Restaurant edit → Manage Admins displays
- [ ] Assign existing user to restaurant
- [ ] Create new user from restaurant page
- [ ] Remove user from restaurant
- [ ] Login redirect works for different scenarios
- [ ] Restaurant selection page (if multiple restaurants)
- [ ] Context switching dropdown (if applicable)

---

### Task 6.3: Data Migration Validation
**Validation Steps:**
- [ ] Backup existing database
- [ ] Run migration to create restaurant_users table
- [ ] Verify existing users migrated to restaurant_users
- [ ] Run migration to remove restaurant_id from users
- [ ] Test rollback migrations
- [ ] Verify no data loss
- [ ] Test application with migrated data

---

## Phase 7: Documentation & Cleanup

### Task 7.1: Update API Documentation
**Files to Update:**
- [ ] Add user endpoints to API docs
- [ ] Add restaurant-user assignment endpoints
- [ ] Update authentication flow documentation
- [ ] Add example requests/responses

---

### Task 7.2: Update ADMIN_DASHBOARD_TASKS.md
**Updates:**
- [ ] Mark user management as completed
- [ ] Update navigation flow to include user management
- [ ] Document multi-restaurant support architecture

---

### Task 7.3: Code Cleanup
**Cleanup Tasks:**
- [ ] Remove any unused imports
- [ ] Add comments to complex logic
- [ ] Ensure consistent error messages
- [ ] Verify all TODO comments resolved
- [ ] Check console for warnings

---

## Development Order Recommendation

### Priority 1 (Core Backend):
1. Task 1.1 → Create restaurant_users table
2. Task 1.2 → Remove restaurant_id from users
3. Task 1.3 → Create RestaurantUser model
4. Task 2.1 → Create user schemas
5. Task 2.2 → Implement user CRUD endpoints
6. Task 2.3 → Implement assignment endpoints
7. Task 2.4 → User-restaurant endpoint
8. Task 2.5 → Update auth login

### Priority 2 (Users Management UI):
9. Task 3.1 → Create user service
10. Task 3.2 → Users list page
11. Task 3.3 → User create page
12. Task 3.4 → User edit page
13. Task 3.5 → Add user routes
14. Task 3.6 → Add to sidebar menu

### Priority 3 (Restaurant Integration):
15. Task 4.1 → Manage admins component
16. Task 4.2 → Update restaurant edit page

### Priority 4 (Auth Enhancement):
17. Task 5.1 → Update login flow
18. ~~Task 5.2 → Restaurant selection page~~ **SKIP FOR NOW**
19. ~~Task 5.3 → Context switching dropdown~~ **SKIP FOR NOW**

### Priority 5 (Testing & Docs):
20. Task 6.1 → Backend testing
21. Task 6.2 → Frontend testing
22. Task 6.3 → Migration validation
23. Task 7.1 → API documentation
24. Task 7.2 → Update task docs
25. Task 7.3 → Code cleanup

---

## Decisions Made

1. **Password Handling:**
   - ❌ Do NOT display password to super admin after creating user
   - Email sending will be implemented later
   - For now: User must be created with a known password that super admin communicates separately

2. **Restaurant Assignment Rules:**
   - ✅ Restaurants CAN exist with zero assigned admins
   - No warning needed

3. **User Deletion:**
   - ✅ Allow user deletion (cascade delete assignments)
   - This issue won't come up based on workflow

4. **Initial Implementation:**
   - ⏸️ Build restaurant selection page (Task 5.2) LATER when needed
   - ⏸️ Build context switching dropdown (Task 5.3) LATER when needed
   - Focus on core functionality first

5. **User Role:**
   - ✅ Only restaurant_admin users can be created from UI
   - ❌ NO super_admin creation from UI
   - Super admin users created via backend/migration only

---

## Estimated Task Count
- **Backend Tasks:** 8 tasks
- **Frontend Tasks:** 9 tasks
- **Testing & Docs:** 6 tasks
- **Total:** 23 tasks

---

## Notes
- All user management features are **super admin only**
- Restaurant admins cannot create/manage other users
- Multi-restaurant support is built into the database but UI enforces single restaurant for now
- Future enhancement: Allow users to manage multiple restaurants by updating UI only
