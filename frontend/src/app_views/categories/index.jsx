/**
 * Categories List Page
 * Manage categories for a restaurant with drag-and-drop reordering
 */

import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { Card, Row, Col, Button, Form, InputGroup, Spinner, Alert, Container, Badge } from 'react-bootstrap'
import { TbSearch, TbPlus, TbEdit, TbTrash, TbGripVertical } from 'react-icons/tb'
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
import { getCategories, deleteCategory, reorderCategories } from '@/services/categoryService'
import { handleApiError } from '@/services/apiClient'
import PageBreadcrumb from '@/components/PageBreadcrumb'

// Sortable Category Card Component
const SortableCategoryCard = ({ category, restaurantId, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="mb-3">
      <Card className={isDragging ? 'shadow-lg' : ''}>
        <Card.Body className="d-flex align-items-center gap-3">
          {/* Drag Handle */}
          <div
            {...attributes}
            {...listeners}
            className="drag-handle"
            style={{ cursor: 'grab', touchAction: 'none' }}
          >
            <TbGripVertical size={24} className="text-muted" />
          </div>

          {/* Category Info */}
          <div className="flex-grow-1">
            <div className="d-flex align-items-center gap-2 mb-1">
              <h5 className="mb-0">{category.name}</h5>
              <Badge bg={category.is_active ? 'success' : 'secondary'}>
                {category.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            {category.description && (
              <p className="text-muted mb-0 small">{category.description}</p>
            )}
          </div>

          {/* Actions */}
          <div className="d-flex gap-2">
            <Link
              to={`/admin/restaurant/${restaurantId}/categories/${category.id}/edit`}
              className="btn btn-sm btn-primary"
            >
              <TbEdit className="me-1" />
              Edit
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete(category.id, category.name)}
            >
              <TbTrash className="me-1" />
              Delete
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}

const CategoriesList = () => {
  const { restaurantId } = useParams()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [saving, setSaving] = useState(false)

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getCategories(restaurantId)
      setCategories(data || [])
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [restaurantId])

  // Handle delete category
  const handleDelete = async (categoryId, categoryName) => {
    if (!window.confirm(`Are you sure you want to delete "${categoryName}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deleteCategory(restaurantId, categoryId)
      fetchCategories()
      alert('Category deleted successfully')
    } catch (err) {
      alert(handleApiError(err))
    }
  }

  // Handle drag end
  const handleDragEnd = async (event) => {
    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    const oldIndex = categories.findIndex((cat) => cat.id === active.id)
    const newIndex = categories.findIndex((cat) => cat.id === over.id)

    const newCategories = arrayMove(categories, oldIndex, newIndex)

    // Update local state immediately for better UX
    setCategories(newCategories)

    // Save new order to backend
    try {
      setSaving(true)
      // Map to {id, display_order} format expected by backend (starting from 1)
      const categoryOrders = newCategories.map((cat, index) => ({
        id: cat.id,
        display_order: index + 1
      }))
      await reorderCategories(restaurantId, categoryOrders)
    } catch (err) {
      setError(handleApiError(err))
      // Revert on error
      fetchCategories()
    } finally {
      setSaving(false)
    }
  }

  // Filter categories by search
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Container fluid>
      <PageBreadcrumb title="Menu" subtitle="Menu Management" />

      <Row className="justify-content-center">
        <Col xxl={10} lg={12}>
          {/* Page Header */}
          <Row className="mb-3">
            <Col>
              <h4 className="mb-0">Menu</h4>
              <p className="text-muted mb-0">
                Drag and drop to reorder categories
                {saving && <span className="ms-2 text-primary">(Saving...)</span>}
              </p>
            </Col>
            <Col xs="auto">
              <Link to={`/admin/restaurant/${restaurantId}/categories/create`}>
                <Button variant="primary">
                  <TbPlus className="me-1" />
                  Add Category
                </Button>
              </Link>
            </Col>
          </Row>

          {/* Search */}
          <Card className="mb-3">
            <Card.Body>
              <Row className="g-3">
                <Col md={6}>
                  <InputGroup>
                    <InputGroup.Text>
                      <TbSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search categories..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Error Alert */}
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Categories List */}
          {loading ? (
            <Card>
              <Card.Body>
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2 text-muted">Loading categories...</p>
                </div>
              </Card.Body>
            </Card>
          ) : filteredCategories.length === 0 ? (
            <Card>
              <Card.Body>
                <div className="text-center py-5">
                  <p className="text-muted mb-0">No categories found</p>
                  <Link
                    to={`/admin/restaurant/${restaurantId}/categories/create`}
                    className="btn btn-primary mt-3"
                  >
                    <TbPlus className="me-1" />
                    Add Your First Category
                  </Link>
                </div>
              </Card.Body>
            </Card>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={filteredCategories.map((cat) => cat.id)}
                strategy={verticalListSortingStrategy}
              >
                {filteredCategories.map((category) => (
                  <SortableCategoryCard
                    key={category.id}
                    category={category}
                    restaurantId={restaurantId}
                    onDelete={handleDelete}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </Col>
      </Row>
    </Container>
  )
}

export default CategoriesList