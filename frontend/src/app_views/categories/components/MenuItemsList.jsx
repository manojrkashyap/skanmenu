/**
 * Menu Items List Component
 * Manage menu items within a category
 */

import { useState, useEffect } from 'react'
import { Card, Button, Spinner, Alert, Badge, Modal, Form, FormControl, FormGroup, FormLabel, Row, Col } from 'react-bootstrap'
import { TbPlus, TbEdit, TbTrash, TbToggleLeft, TbToggleRight } from 'react-icons/tb'
import { getMenuItems, createMenuItem, deleteMenuItem, toggleItemAvailability } from '@/services/menuItemService'
import { handleApiError } from '@/services/apiClient'

const MenuItemsList = ({ categoryId, categoryName }) => {
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    food_type: 'veg',
    is_available: true,
  })

  // Fetch menu items
  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getMenuItems(categoryId)
      setMenuItems(data || [])
    } catch (err) {
      setError(handleApiError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (categoryId) {
      fetchMenuItems()
    }
  }, [categoryId])

  // Handle create menu item
  const handleCreate = async (e) => {
    e.preventDefault()
    setCreateError('')
    setCreating(true)

    try {
      await createMenuItem(categoryId, {
        ...formData,
        price: parseFloat(formData.price),
      })

      setFormData({
        name: '',
        description: '',
        price: '',
        food_type: 'veg',
        is_available: true,
      })
      setShowCreateModal(false)
      fetchMenuItems()
    } catch (err) {
      setCreateError(handleApiError(err))
    } finally {
      setCreating(false)
    }
  }

  // Handle delete
  const handleDelete = async (itemId, itemName) => {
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  return (
    <>
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0">Menu Items</h5>
            <small className="text-muted">Items in {categoryName}</small>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowCreateModal(true)}
          >
            <TbPlus className="me-1" />
            Add Item
          </Button>
        </Card.Header>
        <Card.Body>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" size="sm" />
              <p className="mt-2 text-muted small">Loading items...</p>
            </div>
          ) : menuItems.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-0 small">No menu items yet</p>
              <Button
                variant="primary"
                size="sm"
                className="mt-3"
                onClick={() => setShowCreateModal(true)}
              >
                <TbPlus className="me-1" />
                Add First Item
              </Button>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="list-group-item d-flex justify-content-between align-items-start px-0"
                >
                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h6 className="mb-0">{item.name}</h6>
                      <Badge bg={item.food_type === 'veg' ? 'success' : 'danger'} className="text-uppercase">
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
                      <strong>${item.price.toFixed(2)}</strong>
                    </p>
                  </div>

                  <div className="d-flex gap-1">
                    <Button
                      variant={item.is_available ? 'success' : 'secondary'}
                      size="sm"
                      onClick={() => handleToggleAvailability(item.id, item.is_available)}
                      title={item.is_available ? 'Mark as unavailable' : 'Mark as available'}
                    >
                      {item.is_available ? <TbToggleRight /> : <TbToggleLeft />}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(item.id, item.name)}
                    >
                      <TbTrash />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Create Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Menu Item</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {createError && (
            <Alert variant="danger" dismissible onClose={() => setCreateError('')}>
              {createError}
            </Alert>
          )}

          <Form onSubmit={handleCreate}>
            <FormGroup className="mb-3">
              <FormLabel>Item Name <span className="text-danger">*</span></FormLabel>
              <FormControl
                type="text"
                name="name"
                placeholder="e.g., Margherita Pizza"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={creating}
              />
            </FormGroup>

            <FormGroup className="mb-3">
              <FormLabel>Description</FormLabel>
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                placeholder="Item description (optional)"
                value={formData.description}
                onChange={handleChange}
                disabled={creating}
              />
            </FormGroup>

            <Row className="mb-3">
              <Col>
                <FormGroup>
                  <FormLabel>Price <span className="text-danger">*</span></FormLabel>
                  <FormControl
                    type="number"
                    step="0.01"
                    name="price"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    disabled={creating}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <FormLabel>Food Type <span className="text-danger">*</span></FormLabel>
                  <Form.Select
                    name="food_type"
                    value={formData.food_type}
                    onChange={handleChange}
                    disabled={creating}
                  >
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                    <option value="egg">Egg</option>
                  </Form.Select>
                </FormGroup>
              </Col>
            </Row>

            <FormGroup className="mb-3">
              <Form.Check
                type="checkbox"
                id="is_available"
                name="is_available"
                label="Available for order"
                checked={formData.is_available}
                onChange={handleChange}
                disabled={creating}
              />
            </FormGroup>

            <div className="d-flex gap-2">
              <Button variant="primary" type="submit" disabled={creating}>
                {creating ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  'Create Item'
                )}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowCreateModal(false)
                  setCreateError('')
                }}
                disabled={creating}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default MenuItemsList
