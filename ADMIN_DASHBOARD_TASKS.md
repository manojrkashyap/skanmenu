# Admin Dashboard - Task Breakdown

## Overview
Two-tier admin system:
1. **Super Admin** - Manages all restaurants, can switch context to any restaurant
2. **Restaurant Admin** - Manages only their assigned restaurant

## Navigation Flow

### Super Admin Navigation:
1. **Super Admin Dashboard** (`/admin/dashboard`)
   - Shows stats: Total restaurants, Active restaurants, Total admins
   - Quick actions: Create Restaurant, Create Admin
   - No menu management at this level

2. **Restaurant List** (`/admin/restaurants`)
   - List of all restaurants with Edit/Delete/QR/Manage buttons
   - Edit button → Edit restaurant details (name, type, logo)
   - Delete button → Delete restaurant
   - QR button → Download/view QR code
   - **Manage button** → Switches super admin context to act as admin for THAT restaurant

3. **Restaurant Dashboard** (After clicking Manage - `/admin/restaurant/{id}/menu`)
   - Super admin is now "acting as" the restaurant admin
   - Top bar shows: "Managing: {Restaurant Name}" + "Exit to Super Admin" button
   - Full access to: Categories, Menu Items, etc.
   - This is the SAME view as Restaurant Admin sees for their own restaurant

### Restaurant Admin Navigation:
1. After login → Directly lands on **their** restaurant dashboard (`/admin/restaurant/{their_id}/menu`)
2. Cannot see other restaurants
3. Cannot access super admin features (create restaurants, create users)

**Key Point:** Super Admin has an extra layer - they first see their dashboard with restaurant list, then click "Manage" to switch context and manage that specific restaurant's menu.

---

## Phase 1: Authentication & Layout

### Task 1.1: Login & Auth Flow ✅
- [x] Login page with email/password
- [x] Auth context with JWT
- [x] Protected routes
- [x] Auto redirect if unauthorized

### Task 1.2: Admin Layout Component
- [ ] Sidebar navigation
- [ ] Top header with user info & logout
- [ ] Main content area
- [ ] Responsive for desktop (1024px+)
- [ ] Breadcrumb navigation

---

## Phase 2: Super Admin Dashboard

### Task 2.1: Super Admin Home/Dashboard
**Route:** `/admin/dashboard`

**Display:**
- [ ] Welcome message with user name
- [ ] Stats cards:
  - Total restaurants
  - Total active restaurants
  - Total restaurant admins
- [ ] Quick actions: "Create Restaurant", "Create Admin"

**Important Notes:**
- This dashboard is ONLY for super admin
- Does NOT show menu items or categories
- Main purpose: Overview of all restaurants + quick actions
- To manage a specific restaurant → Click "View" from restaurant list → Enter restaurant context

### Task 2.2: Restaurant List Page ✅
**Route:** `/admin/restaurants`

**Features:**
- [x] Table showing all restaurants:
  - Name
  - Slug
  - Type (veg/non-veg)
  - Status (active/inactive)
  - Created date
  - Actions column
- [x] Actions per restaurant:
  - **Manage** button (switches super admin to act as admin for this restaurant)
  - **Edit** button (modal/page to edit restaurant details)
  - **Delete** button (confirmation dialog)
  - **QR Code** button (download QR)
- [x] "Create Restaurant" button at top
- [x] Search/filter functionality

### Task 2.3: Create Restaurant ✅
**Component:** Modal or separate page

**Form fields:**
- [x] Restaurant name (required)
- [x] Slug (auto-generated from name)
- [x] Type: veg/non-veg (dropdown)
- [x] Logo upload (optional, with preview)
- [x] Submit → Auto-generates QR code
- [x] Redirect to list on success

### Task 2.4: Edit Restaurant
**Component:** Modal or separate page

**Form fields:*
- [x] Same as create
- [ ] Can regenerate QR code
- [x] Can activate/deactivate restaurant

### Task 2.5: Create Restaurant Admin
**Route:** `/admin/users/create`

**Form fields:**
- [ ] Email (required)
- [ ] Password (required, min 8 chars)
- [ ] Select restaurant (dropdown)
- [ ] Role: restaurant_admin (fixed)
- [ ] Submit → Creates user
- [ ] Show credentials to copy/send

### Task 2.6: Context Switching (Manage Restaurant) - IMPORTANT!
**When super admin clicks "Manage" on a restaurant:**
- [ ] Set current restaurant context in state/localStorage (switch context)
- [ ] Redirect to `/admin/restaurant/{restaurant_id}/menu`
- [ ] Show top bar indicator: "Managing: {Restaurant Name}"
- [ ] Show "Exit to Super Admin" button (returns to `/admin/dashboard` or `/admin/restaurants`)
- [ ] Load restaurant's categories & menu items
- [ ] Super admin can now manage this restaurant's menu as if they were the restaurant admin
- [ ] Sidebar navigation changes to restaurant-specific menu (Categories, Menu Items)

**This is the key difference:**
- Super Admin has TWO modes:
  1. **Super Admin Mode** (`/admin/dashboard`, `/admin/restaurants`) - Sees all restaurants, can create/edit/delete
  2. **Restaurant Context Mode** (`/admin/restaurant/{id}/*`) - Acts as admin for ONE specific restaurant
- Restaurant Admin has ONE mode:
  1. **Restaurant Mode** (lands directly on `/admin/restaurant/{their_id}/menu`) - Can only see/manage their restaurant

**Context Switching:**
- Super Admin clicks "Manage" → Switches to Restaurant Context Mode → Can manage that restaurant's menu
- Super Admin clicks "Exit to Super Admin" → Switches back to Super Admin Mode → Sees all restaurants again

---

## Phase 3: Restaurant Dashboard (Shared by Super Admin in Context & Restaurant Admin)

### Task 3.1: Restaurant Dashboard Layout
**Route:** `/admin/restaurant/{restaurant_id}/menu`

**Components:**
- [ ] Restaurant header:
  - Logo (if available)
  - Restaurant name
  - Type badge (veg/non-veg)
  - QR code download button
- [ ] Sidebar/tabs navigation:
  - Categories
  - Menu Items (active tab)
- [ ] Main content area

### Task 3.2: Categories Management
**Route:** `/admin/restaurant/{restaurant_id}/categories`

**Features:**
- [ ] List of categories with:
  - Name
  - Description
  - Display order
  - Active/Inactive status
  - Actions (Edit, Delete)
- [ ] Drag-and-drop to reorder (library: react-beautiful-dnd or dnd-kit)
- [ ] "Add Category" button
- [ ] Create/Edit category modal:
  - Name (required)
  - Description (optional)
  - Display order (auto-set)
  - Active toggle

### Task 3.3: Menu Items Management (By Category)
**Route:** `/admin/restaurant/{restaurant_id}/menu`

**Layout:**
- [ ] Tabs/accordion for each category
- [ ] Click category to expand and show items

**Per Category:**
- [ ] List of menu items in that category:
  - Image thumbnail
  - Name
  - Description (truncated)
  - Price
  - Food type badge (veg/non-veg/egg)
  - Special badges (chef's special, jain, recommended)
  - Availability status
  - Actions (Edit, Delete, Toggle availability)
- [ ] Drag-and-drop to reorder within category
- [ ] "Add Item" button per category

### Task 3.4: Create/Edit Menu Item
**Component:** Modal or side panel

**Form fields:**
- [ ] Name (required)
- [ ] Description (textarea)
- [ ] Price (number, required)
- [ ] Food type (dropdown: veg/non-veg/egg)
- [ ] Image upload:
  - Click to upload or drag-drop
  - Preview uploaded image
  - Remove/replace image
- [ ] Allergens (text input, comma-separated)
- [ ] Special flags (checkboxes):
  - Chef's Special
  - Jain Food
  - Recommended
- [ ] Availability toggle
- [ ] Display order (auto-set, editable)
- [ ] Submit button

### Task 3.5: Quick Actions
- [ ] Toggle availability (checkbox in list, instant update)
- [ ] Delete with confirmation
- [ ] Duplicate item (copy to same or different category)

---

## Phase 4: Restaurant Admin Dashboard

### Task 4.1: Restaurant Admin Login
**Same as super admin login**
- [ ] After login, check user role
- [ ] If restaurant_admin → redirect to their restaurant dashboard
- [ ] Load restaurant_id from user object

### Task 4.2: Restaurant Admin View
**Route:** `/admin/dashboard` (redirects to `/admin/restaurant/{their_restaurant_id}/menu`)

**Behavior:**
- [ ] Same UI as Phase 3 (restaurant dashboard)
- [ ] Cannot see other restaurants
- [ ] Cannot create restaurants or admins
- [ ] Can only manage their own restaurant's menu

---

## Phase 5: UI/UX Enhancements

### Task 5.1: Loading States
- [ ] Skeleton loaders for tables
- [ ] Spinners for form submissions
- [ ] Loading indicator for image uploads

### Task 5.2: Error Handling
- [ ] Toast notifications for success/error
- [ ] Validation error messages in forms
- [ ] Network error handling

### Task 5.3: Confirmation Dialogs
- [ ] Delete restaurant confirmation
- [ ] Delete category confirmation (warn about menu items)
- [ ] Delete menu item confirmation
- [ ] Logout confirmation

### Task 5.4: Drag-and-Drop
- [ ] Visual feedback while dragging
- [ ] Drop zones highlighted
- [ ] Auto-save new order on drop
- [ ] Loading state during reorder API call

### Task 5.5: Image Upload
- [ ] Drag-and-drop zone
- [ ] Click to select file
- [ ] Image preview
- [ ] Progress indicator during upload
- [ ] File type/size validation
- [ ] Crop/resize tool (optional)

---

## Phase 6: Additional Features

### Task 6.1: Search & Filters
- [ ] Search restaurants (super admin)
- [ ] Search menu items within restaurant
- [ ] Filter by category
- [ ] Filter by food type
- [ ] Filter by availability

### Task 6.2: Bulk Operations
- [ ] Bulk delete items (checkbox selection)
- [ ] Bulk mark unavailable
- [ ] Bulk move to another category

### Task 6.3: QR Code Management
- [ ] Preview QR code in modal
- [ ] Download as PNG
- [ ] Regenerate QR code
- [ ] QR code with restaurant logo (optional)

---

## Technology Stack for Admin

### Core Libraries:
- **React Router** - Routing
- **Axios** - API calls
- **Tailwind CSS** - Styling
- **React Hook Form** - Form handling
- **React Query** (optional) - Data fetching & caching

### Drag-and-Drop:
- **@dnd-kit/core** or **react-beautiful-dnd**

### UI Components:
- **Headless UI** - Modals, dropdowns, dialogs
- **React Hot Toast** - Notifications
- **React Icons** - Icons

### Image Upload:
- **react-dropzone** - Drag-drop file upload

---

## Development Order (Recommended)

1. ✅ Authentication & Login
2. Admin Layout & Navigation
3. Super Admin Dashboard (home + restaurant list)
4. Create/Edit Restaurant
5. Create Restaurant Admin
6. Restaurant Dashboard (categories list)
7. Menu Items Management (basic CRUD)
8. Drag-and-drop reordering
9. Image upload
10. Context switching (View button)
11. Polish UI/UX
12. Error handling & validations

---

## Estimated Components Count

**Pages:** ~8-10
- Login
- Super Admin Dashboard
- Restaurant List
- Create Restaurant Admin
- Restaurant Menu (shared)
- Categories Management
- 404/Error pages

**Components:** ~20-30
- Layout (Sidebar, Header)
- Table components
- Form components (Input, Select, Textarea, FileUpload)
- Modal/Dialog
- Card components
- Badge components
- Button variants
- Loading states

---

## Notes

- All forms should have client-side validation
- All API calls should have loading & error states
- All delete actions need confirmation
- Images should be optimized before upload
- Mobile responsive for admin is NOT priority (desktop-only)
- Focus on clean, intuitive UX for restaurant owners

---

## Questions to Clarify

1. Should restaurant admins see their own restaurant stats? (items count, categories count)
   Ans: Yes, Required. They need to know how many categories they have and items
2. Can restaurant admins edit restaurant details (name, logo) or only super admin?
   Ans: Yes, they can.
3. Should we have a "Preview Menu" button to see public menu view?
  Ans: Since Public api is there, we can provide that button. I guess thats simpler
4. Do we need activity logs (who created/edited what)?
  Ans: No need.
5. Should categories be deletable if they have menu items? (cascade or prevent)
   Ans: No, they cannot be deleted, until all the items are moved.

