/**
 * Public Menu Page
 * Clean, mobile-first menu display for customers
 * URL: /:restaurantName/:restaurantId/menu
 */

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router'
import { Container, Spinner, Alert, Badge, Form, InputGroup, Button, Offcanvas } from 'react-bootstrap'
import { TbLeaf, TbMeat, TbEgg, TbChefHat, TbSearch, TbX, TbMenu } from 'react-icons/tb'
import { getPublicMenu } from '@/services/publicMenuService'
import { ImageWithFallback } from '@/components/ImageWithFallback'

/**
 * Veg/Non-veg Indicator Component
 * Square border with colored dot inside
 */
const FoodTypeIndicator = ({ type }) => {
  const colors = {
    veg: '#28a745',
    'non-veg': '#dc3545',
    egg: '#ffc107'
  }

  const color = colors[type] || colors.veg

  return (
    <div
      style={{
        width: '16px',
        height: '16px',
        border: `2px solid ${color}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      <div
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: color
        }}
      />
    </div>
  )
}

/**
 * Menu Item Component
 * Horizontal layout with image on left
 */
const MenuItem = ({ item, getImageUrl }) => {
  return (
    <div className="menu-item border-bottom pb-3 mb-3">
      <div className="d-flex gap-3">
        {/* Image on the left */}
        {item.image_url && (
          <div className="flex-shrink-0">
            <ImageWithFallback
              src={getImageUrl(item.image_url)}
              alt={item.name}
              className="rounded"
              style={{
                width: '96px',
                height: '96px',
                objectFit: 'cover'
              }}
            />
          </div>
        )}

        {/* Content on the right */}
        <div className="flex-grow-1 d-flex flex-column justify-content-between" style={{ minHeight: '96px' }}>
          {/* Top section: Name with food type indicator and Recommended badge */}
          <div className="d-flex justify-content-between align-items-start gap-2">
            <div className="d-flex align-items-start gap-2">
              {/* Veg/Non-veg indicator */}
              <div style={{ marginTop: '2px' }}>
                <FoodTypeIndicator type={item.food_type} />
              </div>
              <h6 className="mb-0 flex-grow-1">{item.name}</h6>
            </div>

            {/* Recommended badge at top right */}
            {item.is_recommended && (
              <Badge bg="secondary" className="text-nowrap" style={{ fontSize: '0.75rem' }}>
                Recommended
              </Badge>
            )}
          </div>

          {/* Description */}
          {item.description && (
            <p className="text-muted mb-0 ms-4 small">{item.description}</p>
          )}

          {/* Allergens */}
          {item.allergens && (
            <div className="ms-4">
              <small className="text-warning">
                <strong>Allergens:</strong> {item.allergens}
              </small>
            </div>
          )}

          {/* Bottom section: Icons and price */}
          <div className="d-flex justify-content-end align-items-center gap-2 ms-4">
            {/* Chef's special icon */}
            {item.is_chefs_special && (
              <TbChefHat size={16} className="text-warning" />
            )}

            {/* Jain food icon */}
            {item.is_jain_food && (
              <TbLeaf size={16} className="text-success" />
            )}

            {/* Price */}
            <span className="fw-bold text-dark">₹{parseFloat(item.price).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Category Section Component
 * Simple header with bottom border
 */
const CategorySection = ({ category, getImageUrl, categoryRef }) => {
  if (!category.items || category.items.length === 0) {
    return null
  }

  return (
    <div className="mb-5" ref={categoryRef}>
      {/* Category Header - Simple with bottom border */}
      <h2 className="mb-4 pb-2 border-bottom border-primary border-2">
        {category.name}
      </h2>
      {category.description && (
        <p className="text-muted mb-4">{category.description}</p>
      )}

      {/* Category Items */}
      <div>
        {category.items.map((item) => (
          <MenuItem key={item.id} item={item} getImageUrl={getImageUrl} />
        ))}
      </div>
    </div>
  )
}

/**
 * Main Public Menu Page Component
 */
const PublicMenu = () => {
  const { restaurantId } = useParams()
  const [menuData, setMenuData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCategories, setShowCategories] = useState(false)
  const categoryRefs = useRef({})

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getPublicMenu(restaurantId)
        setMenuData(data)
      } catch (err) {
        console.error('Error fetching menu:', err)
        setError(err.response?.data?.detail || 'Failed to load menu. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    if (restaurantId) {
      fetchMenu()
    }
  }, [restaurantId])

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null
    if (imageUrl.startsWith('http')) return imageUrl
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    const serverUrl = baseUrl.replace('/api', '')
    return `${serverUrl}${imageUrl}`
  }

  // Filter categories and items based on search query
  const getFilteredData = () => {
    if (!menuData || !searchQuery.trim()) {
      return {
        recommendedItems: menuData?.recommended_items || [],
        categories: menuData?.categories || []
      }
    }

    const query = searchQuery.toLowerCase().trim()

    // Filter recommended items
    const filteredRecommended = (menuData.recommended_items || []).filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
    )

    // Filter categories and their items
    const filteredCategories = (menuData.categories || [])
      .map((category) => ({
        ...category,
        items: category.items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            (item.description && item.description.toLowerCase().includes(query))
        ),
      }))
      .filter((category) => category.items.length > 0)

    return {
      recommendedItems: filteredRecommended,
      categories: filteredCategories
    }
  }

  // Scroll to category
  const scrollToCategory = (categoryId) => {
    const element = categoryRefs.current[categoryId]
    if (element) {
      const yOffset = -180 // Account for sticky header
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
      setShowCategories(false)
    }
  }

  const filteredData = getFilteredData()
  const hasResults = filteredData.recommendedItems.length > 0 || filteredData.categories.length > 0

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading menu...</p>
        </div>
      </Container>
    )
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    )
  }

  if (!menuData) {
    return (
      <Container className="py-5">
        <Alert variant="warning">No menu data available</Alert>
      </Container>
    )
  }

  return (
    <div className="public-menu-page bg-white min-vh-100 pb-5">
      {/* Restaurant Header */}
      <div className="bg-white shadow-sm sticky-top" style={{ top: 0, zIndex: 100 }}>
        <Container className="py-3">
          {/* Logo */}
          <div className="d-flex justify-content-center mb-3">
            {menuData.logo_url && (
              <ImageWithFallback
                src={getImageUrl(menuData.logo_url)}
                alt={menuData.restaurant_name}
                style={{
                  height: '64px',
                  width: 'auto',
                  objectFit: 'contain'
                }}
              />
            )}
          </div>

          {/* Search Bar */}
          <div className="position-relative">
            <TbSearch
              className="position-absolute text-muted"
              size={16}
              style={{
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)'
              }}
            />
            <Form.Control
              type="text"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '40px' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="btn btn-link position-absolute"
                style={{
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  padding: '4px'
                }}
              >
                <TbX size={16} className="text-muted" />
              </button>
            )}
          </div>
        </Container>
      </div>

      {/* Menu Content */}
      <Container className="py-4">
        {searchQuery && !hasResults && (
          <Alert variant="info">
            No menu items found for "{searchQuery}". Try a different search term.
          </Alert>
        )}

        {/* Recommended Items Section */}
        {filteredData.recommendedItems.length > 0 && (
          <CategorySection
            category={{
              name: 'Recommended',
              description: 'Our top picks for you',
              items: filteredData.recommendedItems,
            }}
            getImageUrl={getImageUrl}
            categoryRef={(el) => (categoryRefs.current['recommended'] = el)}
          />
        )}

        {/* Regular Categories */}
        {filteredData.categories.length > 0 ? (
          filteredData.categories.map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              getImageUrl={getImageUrl}
              categoryRef={(el) => (categoryRefs.current[category.id] = el)}
            />
          ))
        ) : !searchQuery ? (
          <Alert variant="info">No menu items available</Alert>
        ) : null}
      </Container>

      {/* Floating Menu Button */}
      {menuData && menuData.categories && menuData.categories.length > 0 && (
        <>
          <Button
            variant="dark"
            className="position-fixed rounded-circle shadow-lg d-flex align-items-center justify-content-center"
            style={{
              bottom: '1.5rem',
              right: '1.5rem',
              width: '56px',
              height: '56px',
              zIndex: 1050
            }}
            onClick={() => setShowCategories(true)}
          >
            <TbMenu size={24} />
          </Button>

          {/* Category Navigation Drawer */}
          <Offcanvas
            show={showCategories}
            onHide={() => setShowCategories(false)}
            placement="bottom"
            style={{ height: '70vh' }}
          >
            <Offcanvas.Header closeButton>
              <Offcanvas.Title>Menu Categories</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <div>
                {menuData.recommended_items && menuData.recommended_items.length > 0 && (
                  <button
                    onClick={() => scrollToCategory('recommended')}
                    className="category-nav-item w-100 text-start border-0 bg-transparent py-3"
                  >
                    <div className="d-flex align-items-center justify-content-between">
                      <span>Recommended</span>
                      <span className="text-muted fw-normal">{menuData.recommended_items.length} items</span>
                    </div>
                  </button>
                )}
                {menuData.categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => scrollToCategory(category.id)}
                    className="category-nav-item w-100 text-start border-0 bg-transparent py-3"
                  >
                    <div className="d-flex align-items-center justify-content-between">
                      <span>{category.name}</span>
                      <span className="text-muted fw-normal">{category.items.length} items</span>
                    </div>
                  </button>
                ))}
              </div>
            </Offcanvas.Body>
          </Offcanvas>
        </>
      )}

      <style>{`
        /* Menu item border */
        .menu-item:last-child {
          border-bottom: none !important;
          margin-bottom: 0 !important;
          padding-bottom: 0 !important;
        }

        /* Category navigation items */
        .category-nav-item {
          border-bottom: 1px solid #dee2e6;
          transition: background-color 0.2s ease;
        }

        .category-nav-item:last-child {
          border-bottom: none;
        }

        .category-nav-item:hover {
          background-color: #f8f9fa !important;
        }

        /* Remove button outline */
        button:focus {
          outline: none;
          box-shadow: none;
        }

        /* Mobile optimizations */
        @media (max-width: 767px) {
          h2 {
            font-size: 1.25rem;
          }

          h6 {
            font-size: 0.95rem;
          }
        }
      `}</style>
    </div>
  )
}

export default PublicMenu