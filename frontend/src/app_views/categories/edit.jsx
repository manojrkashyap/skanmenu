/**
 * Edit Category Page
 * Two-column layout: Category edit (col-3) + Menu items (col-9)
 */

import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button, Card, CardBody, Col, Container, Form, FormControl, FormGroup, FormLabel, FormCheck, Row, Alert, Spinner, Badge } from 'react-bootstrap'
import { TbPlus, TbTrash, TbEdit, TbEye, TbEyeOff, TbGripVertical } from 'react-icons/tb'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import PageBreadcrumb from '@/components/PageBreadcrumb'
import { getCategoryById, updateCategory } from '@/services/categoryService'
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, toggleItemAvailability, uploadItemImage, reorderMenuItems } from '@/services/menuItemService'
import { getRestaurantById } from '@/services/restaurantService'
import { handleApiError } from '@/services/apiClient'

// Sortable Menu Item Component
const SortableMenuItem = ({ item, getImageUrl, onEdit, onDelete, onToggleAvailability }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`list-group-item d-flex gap-3 align-items-start ${isDragging ? 'shadow-lg' : ''}`}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="drag-handle"
        style={{ cursor: 'grab', touchAction: 'none', display: 'flex', alignItems: 'center' }}
      >
        <TbGripVertical size={24} className="text-muted" />
      </div>

      {/* Item Image */}
      {item.image_url && (
        <img
          src={getImageUrl(item.image_url)}
          alt={item.name}
          style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }}
        />
      )}

      {/* Item Info */}
      <div className="flex-grow-1">
        <div className="d-flex align-items-center gap-2 mb-1">
          <h6 className="mb-0">{item.name}</h6>
          <Badge bg={item.food_type === 'veg' ? 'success' : item.food_type === 'non-veg' ? 'danger' : 'warning'} className="text-uppercase">
            {item.food_type}
          </Badge>
          {!item.is_available && (
            <Badge bg="secondary">Out of Stock</Badge>
          )}
        </div>
        {item.description && (
          <p className="text-muted mb-1 small">{item.description}</p>
        )}
        <p className="mb-0">
          <strong>₹{parseFloat(item.price).toFixed(2)}</strong>
        </p>
      </div>

      {/* Action Buttons */}
      <div className="d-flex gap-1">
        <Button
          variant={item.is_available ? 'success' : 'secondary'}
          size="sm"
          onClick={() => onToggleAvailability(item.id, item.is_available)}
          title={item.is_available ? 'Available' : 'Unavailable'}
        >
          {item.is_available ? <TbEye /> : <TbEyeOff />}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onEdit(item)}
          title="Edit item"
        >
          <TbEdit />
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(item.id, item.name)}
          title="Delete item"
        >
          <TbTrash />
        </Button>
      </div>
    </div>
  )
}

const EditCategory = () => {
  const navigate = useNavigate()
  const { restaurantId, categoryId } = useParams()

  // Helper to get full image URL
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null
    if (imageUrl.startsWith('http')) return imageUrl
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    const serverUrl = baseUrl.replace('/api', '')
    return `${serverUrl}${imageUrl}`
  }

  // Restaurant state
  const [restaurant, setRestaurant] = useState(null)

  // Category state
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [categoryError, setCategoryError] = useState('')
  const [categoryEditMode, setCategoryEditMode] = useState(false)
  const [categoryData, setCategoryData] = useState({
    name: '',
    description: '',
    is_active: true,
  })
  const [originalCategoryData, setOriginalCategoryData] = useState({
    name: '',
    description: '',
    is_active: true,
  })

  // Menu items state
  const [menuItems, setMenuItems] = useState([])
  const [itemsLoading, setItemsLoading] = useState(true)
  const [itemsError, setItemsError] = useState('')
  const [itemsSaving, setItemsSaving] = useState(false)

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Item form state
  const [itemFormData, setItemFormData] = useState({
    name: '',
    description: '',
    price: '',
    food_type: 'veg',
    is_available: true,
    is_chefs_special: false,
    is_jain_food: false,
    is_recommended: false,
  })
  const [itemSubmitting, setItemSubmitting] = useState(false)
  const [itemError, setItemError] = useState('')
  const [editingItemId, setEditingItemId] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  // Fetch restaurant data
  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const data = await getRestaurantById(restaurantId)
        setRestaurant(data)
      } catch (err) {
        console.error('Error fetching restaurant:', err)
      }
    }

    if (restaurantId) {
      fetchRestaurant()
    }
  }, [restaurantId])

  // Fetch category data
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setFetchLoading(true)
        const category = await getCategoryById(restaurantId, categoryId)
        const data = {
          name: category.name,
          description: category.description || '',
          is_active: category.is_active,
        }
        setCategoryData(data)
        setOriginalCategoryData(data)
      } catch (err) {
        setCategoryError(handleApiError(err))
      } finally {
        setFetchLoading(false)
      }
    }

    fetchCategory()
  }, [restaurantId, categoryId])

  // Fetch menu items
  const fetchMenuItems = async () => {
    try {
      setItemsLoading(true)
      setItemsError('')
      const data = await getMenuItems(categoryId)
      setMenuItems(data || [])
    } catch (err) {
      setItemsError(handleApiError(err))
    } finally {
      setItemsLoading(false)
    }
  }

  useEffect(() => {
    if (categoryId) {
      fetchMenuItems()
    }
  }, [categoryId])

  // Handle category form change
  const handleCategoryChange = (e) => {
    const { name, value, type, checked } = e.target
    setCategoryData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Handle category edit mode
  const handleCategoryEdit = () => {
    setCategoryEditMode(true)
  }

  // Handle category cancel
  const handleCategoryCancel = () => {
    setCategoryData(originalCategoryData)
    setCategoryEditMode(false)
    setCategoryError('')
  }

  // Handle category submit
  const handleCategorySubmit = async (e) => {
    e.preventDefault()
    setCategoryError('')
    setCategoryLoading(true)

    try {
      await updateCategory(restaurantId, categoryId, categoryData)
      setOriginalCategoryData(categoryData)
      setCategoryEditMode(false)
      alert('Category updated successfully')
    } catch (err) {
      setCategoryError(handleApiError(err))
    } finally {
      setCategoryLoading(false)
    }
  }

  // Handle item form change
  const handleItemChange = (e) => {
    const { name, value, type, checked } = e.target
    setItemFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Handle image file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedImage(file)
      // Create preview URL
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle edit item (load into form)
  const handleEditItem = (item) => {
    setEditingItemId(item.id)
    setItemFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      food_type: item.food_type,
      is_available: item.is_available,
      is_chefs_special: item.is_chefs_special || false,
      is_jain_food: item.is_jain_food || false,
      is_recommended: item.is_recommended || false,
    })
    setImagePreview(getImageUrl(item.image_url) || null)
    setSelectedImage(null)
    setItemError('')
  }

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingItemId(null)
    setItemFormData({
      name: '',
      description: '',
      price: '',
      food_type: 'veg',
      is_available: true,
      is_chefs_special: false,
      is_jain_food: false,
      is_recommended: false,
    })
    setSelectedImage(null)
    setImagePreview(null)
    setItemError('')
  }

  // Handle item submit (create or update)
  const handleItemSubmit = async (e) => {
    e.preventDefault()
    setItemError('')
    setItemSubmitting(true)

    try {
      const itemData = {
        ...itemFormData,
        price: parseFloat(itemFormData.price),
      }

      let itemId
      if (editingItemId) {
        // Update existing item
        await updateMenuItem(editingItemId, itemData)
        itemId = editingItemId
        alert('Item updated successfully')
      } else {
        // Create new item
        const newItem = await createMenuItem(categoryId, itemData)
        itemId = newItem.id
        alert('Item added successfully')
      }

      // Upload image if selected
      if (selectedImage && itemId) {
        try {
          await uploadItemImage(itemId, selectedImage)
        } catch (err) {
          console.error('Error uploading image:', err)
          alert('Item saved but image upload failed')
        }
      }

      // Reset form
      setEditingItemId(null)
      setItemFormData({
        name: '',
        description: '',
        price: '',
        food_type: 'veg',
        is_available: true,
        is_chefs_special: false,
        is_jain_food: false,
        is_recommended: false,
      })
      setSelectedImage(null)
      setImagePreview(null)

      // Refresh items list
      fetchMenuItems()
    } catch (err) {
      setItemError(handleApiError(err))
    } finally {
      setItemSubmitting(false)
    }
  }

  // Handle delete item
  const handleDeleteItem = async (itemId, itemName) => {
    if (!window.confirm(`Delete "${itemName}"?`)) {
      return
    }

    try {
      await deleteMenuItem(itemId)
      fetchMenuItems()
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Handle toggle availability
  const handleToggleAvailability = async (itemId, currentStatus) => {
    try {
      await toggleItemAvailability(itemId, !currentStatus)
      fetchMenuItems()
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Handle drag end for reordering
  const handleDragEnd = async (event) => {
    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    const oldIndex = menuItems.findIndex((item) => item.id === active.id)
    const newIndex = menuItems.findIndex((item) => item.id === over.id)

    // Optimistically update UI
    const newItems = arrayMove(menuItems, oldIndex, newIndex)
    setMenuItems(newItems)

    // Save to backend
    try {
      setItemsSaving(true)
      const itemOrders = newItems.map((item, index) => ({
        id: item.id,
        display_order: index + 1
      }))
      console.log('Reordering items:', itemOrders)
      const result = await reorderMenuItems(categoryId, itemOrders)
      console.log('Reorder result:', result)
      // Update with the result from backend
      setMenuItems(result)
    } catch (err) {
      console.error('Reorder error:', err)
      setItemsError(handleApiError(err))
      // Revert on error
      fetchMenuItems()
    } finally {
      setItemsSaving(false)
    }
  }

  if (fetchLoading) {
    return (
      <Container fluid>
        <PageBreadcrumb title="Edit Category" subtitle="Categories" />
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2 text-muted">Loading category...</p>
        </div>
      </Container>
    )
  }

  return (
    <Container fluid>
      <PageBreadcrumb title="Edit Category" subtitle="Categories" />

      <Row>
        {/* Left Column - Category + Item Form */}
        <Col md={3}>
          {/* Category Edit Card */}
          <Card className="mb-3">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">Category Details</h6>
              {!categoryEditMode && (
                <Button variant="link" size="sm" onClick={handleCategoryEdit} className="text-decoration-none p-0">
                  <TbEdit className="me-1" />
                  Edit
                </Button>
              )}
            </Card.Header>
            <CardBody>
              {categoryError && (
                <Alert variant="danger" dismissible onClose={() => setCategoryError('')} className="mb-3">
                  {categoryError}
                </Alert>
              )}

              <Form onSubmit={handleCategorySubmit}>
                <FormGroup className="mb-3">
                  <FormLabel className="small">
                    Name <span className="text-danger">*</span>
                  </FormLabel>
                  <FormControl
                    type="text"
                    name="name"
                    placeholder="Category name"
                    value={categoryData.name}
                    onChange={handleCategoryChange}
                    required
                    disabled={!categoryEditMode || categoryLoading}
                    size="sm"
                  />
                </FormGroup>

                <FormGroup className="mb-3">
                  <FormLabel className="small">Description</FormLabel>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="description"
                    placeholder="Description"
                    value={categoryData.description}
                    onChange={handleCategoryChange}
                    disabled={!categoryEditMode || categoryLoading}
                    size="sm"
                  />
                </FormGroup>

                <FormGroup className="mb-3">
                  <FormCheck
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    label="Active"
                    checked={categoryData.is_active}
                    onChange={handleCategoryChange}
                    disabled={!categoryEditMode || categoryLoading}
                  />
                </FormGroup>

                {categoryEditMode && (
                  <div className="d-flex gap-2">
                    <Button
                      variant="primary"
                      type="submit"
                      size="sm"
                      disabled={categoryLoading}
                      className="flex-grow-1"
                    >
                      {categoryLoading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Updating...
                        </>
                      ) : (
                        'Update'
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCategoryCancel}
                      disabled={categoryLoading}
                      className="flex-grow-1"
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </Form>
            </CardBody>
          </Card>

          {/* Add/Edit Item Card */}
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">{editingItemId ? 'Edit Menu Item' : 'Add Menu Item'}</h6>
              {editingItemId && (
                <Button variant="link" size="sm" onClick={handleCancelEdit} className="text-decoration-none p-0">
                  Cancel
                </Button>
              )}
            </Card.Header>
            <CardBody>
              {itemError && (
                <Alert variant="danger" dismissible onClose={() => setItemError('')} className="mb-3">
                  {itemError}
                </Alert>
              )}

              <Form onSubmit={handleItemSubmit}>
                <FormGroup className="mb-3">
                  <FormLabel className="small">
                    Item Name <span className="text-danger">*</span>
                  </FormLabel>
                  <FormControl
                    type="text"
                    name="name"
                    placeholder="e.g., Margherita Pizza"
                    value={itemFormData.name}
                    onChange={handleItemChange}
                    required
                    disabled={itemSubmitting}
                    size="sm"
                  />
                </FormGroup>

                <FormGroup className="mb-3">
                  <FormLabel className="small">Description</FormLabel>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="description"
                    placeholder="Description"
                    value={itemFormData.description}
                    onChange={handleItemChange}
                    disabled={itemSubmitting}
                    size="sm"
                  />
                </FormGroup>

                <FormGroup className="mb-3">
                  <FormLabel className="small">Item Image</FormLabel>
                  <FormControl
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={itemSubmitting}
                    size="sm"
                  />
                  {imagePreview && (
                    <div className="mt-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        style={{ maxWidth: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    </div>
                  )}
                </FormGroup>

                <Row className="mb-3">
                  <Col xs={restaurant?.restaurant_type === 'veg' ? 12 : 6}>
                    <FormGroup>
                      <FormLabel className="small">
                        Price <span className="text-danger">*</span>
                      </FormLabel>
                      <FormControl
                        type="number"
                        step="0.01"
                        name="price"
                        placeholder="0.00"
                        value={itemFormData.price}
                        onChange={handleItemChange}
                        required
                        disabled={itemSubmitting}
                        size="sm"
                      />
                    </FormGroup>
                  </Col>
                  {restaurant?.restaurant_type !== 'veg' && (
                    <Col xs={6}>
                      <FormGroup>
                        <FormLabel className="small">
                          Food Type <span className="text-danger">*</span>
                        </FormLabel>
                        <Form.Select
                          name="food_type"
                          value={itemFormData.food_type}
                          onChange={handleItemChange}
                          disabled={itemSubmitting}
                          size="sm"
                        >
                          <option value="veg">Veg</option>
                          <option value="non-veg">Non-Veg</option>
                          <option value="egg">Egg</option>
                        </Form.Select>
                      </FormGroup>
                    </Col>
                  )}
                </Row>

                <Row className="mb-3">
                  <Col xs={6}>
                    <Form.Check
                      type="checkbox"
                      id="is_available"
                      name="is_available"
                      label="Available"
                      checked={itemFormData.is_available}
                      onChange={handleItemChange}
                      disabled={itemSubmitting}
                    />
                  </Col>
                  <Col xs={6}>
                    <Form.Check
                      type="checkbox"
                      id="is_chefs_special"
                      name="is_chefs_special"
                      label="Chef's Special"
                      checked={itemFormData.is_chefs_special}
                      onChange={handleItemChange}
                      disabled={itemSubmitting}
                    />
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col xs={6}>
                    <Form.Check
                      type="checkbox"
                      id="is_jain_food"
                      name="is_jain_food"
                      label="Jain Special"
                      checked={itemFormData.is_jain_food}
                      onChange={handleItemChange}
                      disabled={itemSubmitting}
                    />
                  </Col>
                  <Col xs={6}>
                    <Form.Check
                      type="checkbox"
                      id="is_recommended"
                      name="is_recommended"
                      label="Recommended"
                      checked={itemFormData.is_recommended}
                      onChange={handleItemChange}
                      disabled={itemSubmitting}
                    />
                  </Col>
                </Row>

                <Button
                  variant={editingItemId ? 'primary' : 'success'}
                  type="submit"
                  size="sm"
                  disabled={itemSubmitting}
                  className="w-100"
                >
                  {itemSubmitting ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      {editingItemId ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    <>
                      {editingItemId ? (
                        <>
                          <TbEdit className="me-1" />
                          Update Item
                        </>
                      ) : (
                        <>
                          <TbPlus className="me-1" />
                          Add Item
                        </>
                      )}
                    </>
                  )}
                </Button>
              </Form>
            </CardBody>
          </Card>
        </Col>

        {/* Right Column - Menu Items List */}
        <Col md={9}>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0">Menu Items</h5>
                <small className="text-muted">Items in {categoryData.name}</small>
              </div>
              {itemsSaving && (
                <Badge bg="primary">
                  <Spinner animation="border" size="sm" className="me-1" />
                  Saving order...
                </Badge>
              )}
            </Card.Header>
            <CardBody>
              {itemsError && (
                <Alert variant="danger" dismissible onClose={() => setItemsError('')}>
                  {itemsError}
                </Alert>
              )}

              {itemsLoading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2 text-muted">Loading items...</p>
                </div>
              ) : menuItems.length === 0 ? (
                <div className="text-center py-5">
                  <p className="text-muted mb-0">No menu items yet</p>
                  <small className="text-muted">Use the form on the left to add items</small>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={menuItems.map((item) => item.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="list-group list-group-flush">
                      {menuItems.map((item) => (
                        <SortableMenuItem
                          key={item.id}
                          item={item}
                          getImageUrl={getImageUrl}
                          onEdit={handleEditItem}
                          onDelete={handleDeleteItem}
                          onToggleAvailability={handleToggleAvailability}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>

      <Row className="mt-3">
        <Col>
          <Button
            variant="secondary"
            onClick={() => navigate(`/admin/restaurant/${restaurantId}/categories`)}
          >
            Back to Categories
          </Button>
        </Col>
      </Row>
    </Container>
  )
}

export default EditCategory
