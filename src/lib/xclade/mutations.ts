import { CART_FRAGMENT, CUSTOMER_FRAGMENT } from "./fragments";

export const CREATE_CART_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation CreateCart($input: CreateCartInput!) {
    createCart(input: $input) {
      ...CartFields
    }
  }
`;

export const ADD_CART_LINE_ITEM_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation AddCartLineItem($cart_id: ID!, $input: AddCartLineItemInput!) {
    addCartLineItem(cart_id: $cart_id, input: $input) {
      ...CartFields
    }
  }
`;

export const ADD_CART_LINE_ITEMS_BULK_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation AddCartLineItemsBulk(
    $cart_id: ID!
    $items: [AddCartLineItemInput!]!
  ) {
    addCartLineItemsBulk(cart_id: $cart_id, items: $items) {
      ...CartFields
    }
  }
`;

export const UPDATE_CART_LINE_ITEM_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation UpdateCartLineItem(
    $cart_id: ID!
    $line_id: ID!
    $input: UpdateCartLineItemInput!
  ) {
    updateCartLineItem(cart_id: $cart_id, line_id: $line_id, input: $input) {
      ...CartFields
    }
  }
`;

export const REMOVE_CART_LINE_ITEM_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation RemoveCartLineItem($cart_id: ID!, $line_id: ID!) {
    removeCartLineItem(cart_id: $cart_id, line_id: $line_id) {
      ...CartFields
    }
  }
`;

export const UPDATE_CART_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation UpdateCart($id: ID!, $input: UpdateCartInput!) {
    updateCart(id: $id, input: $input) {
      ...CartFields
    }
  }
`;

export const ADD_CART_PROMOTIONS_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation AddCartPromotions($cart_id: ID!, $promo_codes: [String!]!) {
    addCartPromotions(cart_id: $cart_id, promo_codes: $promo_codes) {
      ...CartFields
    }
  }
`;

export const REMOVE_CART_PROMOTIONS_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation RemoveCartPromotions($cart_id: ID!, $promo_codes: [String!]!) {
    removeCartPromotions(cart_id: $cart_id, promo_codes: $promo_codes) {
      ...CartFields
    }
  }
`;

export const ADD_CART_SHIPPING_METHOD_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation AddCartShippingMethod(
    $cart_id: ID!
    $input: AddCartShippingMethodInput!
  ) {
    addCartShippingMethod(cart_id: $cart_id, input: $input) {
      ...CartFields
    }
  }
`;

export const CALCULATE_CART_TAXES_MUTATION = /* GraphQL */ `
  ${CART_FRAGMENT}
  mutation CalculateCartTaxes($cart_id: ID!) {
    calculateCartTaxes(cart_id: $cart_id) {
      ...CartFields
    }
  }
`;

export const CREATE_PAYMENT_COLLECTION_MUTATION = /* GraphQL */ `
  mutation CreatePaymentCollection($cart_id: ID!) {
    createPaymentCollection(cart_id: $cart_id) {
      id
      status
      amount
      currency_code
    }
  }
`;

export const INITIALIZE_PAYMENT_SESSION_MUTATION = /* GraphQL */ `
  mutation InitializePaymentSession(
    $payment_collection_id: ID!
    $input: InitializePaymentSessionInput!
  ) {
    initializePaymentSession(
      payment_collection_id: $payment_collection_id
      input: $input
    ) {
      id
      status
      payment_sessions {
        id
        provider_id
        status
        amount
        data
      }
    }
  }
`;

export const COMPLETE_CART_MUTATION = /* GraphQL */ `
  mutation CompleteCart($cart_id: ID!) {
    completeCart(cart_id: $cart_id) {
      id
      display_id
      custom_display_id
      status
      email
      currency_code
      total
      created_at
    }
  }
`;

export const LOGIN_CUSTOMER_MUTATION = /* GraphQL */ `
  ${CUSTOMER_FRAGMENT}
  mutation LoginCustomer($email: String!, $password: String!) {
    login(email: $email, password: $password, actor_type: customer) {
      token
      expires_at
      status
      customer {
        ...CustomerFields
      }
    }
  }
`;

export const REGISTER_CUSTOMER_MUTATION = /* GraphQL */ `
  ${CUSTOMER_FRAGMENT}
  mutation RegisterCustomer($input: CreateCustomerInput!) {
    createCustomer(input: $input) {
      ...CustomerFields
    }
  }
`;

export const CREATE_REVIEW_MUTATION = /* GraphQL */ `
  mutation CreateProductReview($input: CreateReviewInput!) {
    createReview(input: $input) {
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
`;
