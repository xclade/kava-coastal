import {
  CART_FRAGMENT,
  PRODUCT_CARD_FRAGMENT,
  PRODUCT_DETAIL_FRAGMENT,
} from "./fragments";

export const REGIONS_QUERY = /* GraphQL */ `
  query StoreRegions($limit: Int) {
    regions(limit: $limit) {
      regions {
        id
        name
        currency_code
        automatic_taxes
        countries {
          iso_2
          display_name
        }
      }
    }
  }
`;

export const HOME_BOOTSTRAP_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  query StoreHomeBootstrap(
    $productLimit: Int
    $taxonomyLimit: Int
    $pricing_context: PricingContextInput
  ) {
    products(limit: $productLimit, pricing_context: $pricing_context) {
      count
      products {
        ...ProductCardFields
      }
    }
    productCategories(limit: $taxonomyLimit, order: { rank: ASC }) {
      count
      product_categories {
        id
        name
        description
        handle
        rank
        metadata
        product_category_images {
          id
          url
          type
        }
      }
    }
    collections(limit: $taxonomyLimit) {
      count
      collections {
        id
        title
        handle
        metadata
      }
    }
  }
`;

export const LIST_PRODUCTS_QUERY = /* GraphQL */ `
  ${PRODUCT_CARD_FRAGMENT}
  query StoreProducts(
    $limit: Int
    $offset: Int
    $filter: ProductFilterInput
    $pricing_context: PricingContextInput
  ) {
    products(
      limit: $limit
      offset: $offset
      filter: $filter
      pricing_context: $pricing_context
    ) {
      count
      products {
        ...ProductCardFields
      }
    }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = /* GraphQL */ `
  ${PRODUCT_DETAIL_FRAGMENT}
  query StoreProductByHandle(
    $handle: String!
    $pricing_context: PricingContextInput
  ) {
    productByHandle(handle: $handle, pricing_context: $pricing_context) {
      ...ProductDetailFields
    }
  }
`;

export const PRODUCT_REVIEWS_QUERY = /* GraphQL */ `
  query StoreProductReviews($productId: ID!, $limit: Int) {
    reviews(filter: { product_id: $productId }, limit: $limit) {
      count
      reviews {
        id
        title
        content
        rating
        first_name
        last_name
        location
        verified_purchase
        created_at
      }
    }
  }
`;

export const GET_CART_QUERY = /* GraphQL */ `
  ${CART_FRAGMENT}
  query GetCart($id: ID!) {
    cart(id: $id) {
      ...CartFields
    }
  }
`;

export const SHIPPING_OPTIONS_QUERY = /* GraphQL */ `
  query ListShippingOptions($cart_id: ID!) {
    shippingOptions(cart_id: $cart_id) {
      shipping_options {
        id
        name
        amount
        price_type
        calculated_price {
          calculated_amount
        }
      }
    }
  }
`;

export const PAYMENT_PROVIDERS_QUERY = /* GraphQL */ `
  query ListPaymentProviders($region_id: ID!) {
    paymentProviders(region_id: $region_id) {
      payment_providers {
        id
        is_enabled
        provider_type
        display_name
        description
        instructions
      }
    }
  }
`;
