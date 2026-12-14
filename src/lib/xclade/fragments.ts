/**
 * Canonical GraphQL fragments aligned with Xclade Store Backend (`graph/store/schema/*.graphqls`).
 * All monetary amounts returned by Xclade GraphQL are in major currency units (e.g. 228 = $228.00).
 */

export const PRODUCT_CARD_FRAGMENT = /* GraphQL */ `
  fragment ProductCardFields on Product {
    id
    title
    handle
    subtitle
    status
    thumbnail
    collection_id
    brand {
      id
      name
    }
    categories {
      id
      name
      handle
    }
    tags {
      id
      value
    }
    images {
      id
      url
      rank
    }
    rating_summary {
      average_rating
      review_count
    }
    variants {
      id
      title
      sku
      thumbnail
      inventory_quantity
      allow_backorder
      manage_inventory
      options {
        id
        value
        option {
          id
          title
        }
      }
      variant_image {
        id
        url
        alt
      }
      calculated_price {
        calculated_amount
        original_amount
        currency_code
      }
      prices {
        id
        amount
        currency_code
      }
    }
  }
`;

export const PRODUCT_DETAIL_FRAGMENT = /* GraphQL */ `
  fragment ProductDetailFields on Product {
    id
    title
    handle
    subtitle
    description
    status
    thumbnail
    material
    weight
    metadata
    collection_id
    collection {
      id
      title
      handle
    }
    brand {
      id
      name
    }
    categories {
      id
      name
      handle
    }
    tags {
      id
      value
    }
    images {
      id
      url
      rank
    }
    options {
      id
      title
      values {
        id
        value
      }
    }
    rating_summary {
      average_rating
      review_count
    }
    variants {
      id
      title
      sku
      thumbnail
      inventory_quantity
      allow_backorder
      manage_inventory
      options {
        id
        value
        option {
          id
          title
        }
      }
      variant_image {
        id
        url
        alt
      }
      calculated_price {
        calculated_amount
        original_amount
        currency_code
      }
      prices {
        id
        amount
        currency_code
      }
    }
  }
`;

export const CART_FRAGMENT = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    region_id
    customer_id
    payment_collection_id
    currency_code
    email
    subtotal
    discount_total
    shipping_total
    tax_total
    total
    metadata
    promotions {
      id
      code
      is_automatic
    }
    shipping_methods {
      id
      name
      amount
      shipping_option_id
    }
    items {
      id
      title
      subtitle
      thumbnail
      quantity
      variant_id
      product_id
      product_title
      product_handle
      variant_sku
      variant_title
      unit_price
      compare_at_unit_price
      subtotal
      total
    }
  }
`;

export const CUSTOMER_FRAGMENT = /* GraphQL */ `
  fragment CustomerFields on Customer {
    id
    email
    first_name
    last_name
    phone
  }
`;
