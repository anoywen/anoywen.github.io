export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

export interface Country {
  id: number;
  name: string;
  flagEmoji: string;
  productCount: number;
}

export interface Brand {
  id: number;
  name: string;
  countryId: number;
  countryName: string;
  flagEmoji: string;
  countryVerified: boolean;
  productCount: number;
}

export interface ProductImage {
  id: number;
  imageUrl: string;
}

export interface Product {
  id: number;
  sellerId: number;
  sellerName: string;
  sellerRating: number;
  sellerReviewCount: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  brandId: number | null;
  brandName: string;
  countryId: number | null;
  countryName: string;
  flagEmoji: string;
  countryVerified: boolean;
  name: string;
  description: string;
  specs: Record<string, string>;
  pricePhp: number;
  priceEstimated: boolean;
  condition: 'New' | 'Used';
  stock: number;
  compatibility: string;
  confidence?: 'High' | 'Medium' | 'Low';
  verifyNote?: string;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
  images: ProductImage[];
}

export interface CartItem {
  itemId: number;
  productId: number;
  quantity: number;
  name: string;
  pricePhp: number;
  stock: number;
  condition: string;
  sellerId: number;
  sellerName: string;
  imageUrl: string | null;
  subtotalPhp: number;
}

export interface CartResponse {
  items: CartItem[];
  itemCount: number;
  totalPhp: number;
}

export interface OrderItemSummary {
  id: number;
  productId: number;
  quantity: number;
  unitPricePhp: number;
  productName: string;
  sellerName?: string;
  imageUrl: string | null;
  hasReviewed?: boolean;
  existingReviewId?: number | null;
}

export interface OrderRecord {
  id: number;
  orderRef: string;
  shippingName: string;
  shippingAddress: string;
  shippingPhone: string;
  paymentMethod: 'COD' | 'GCash' | 'Card';
  totalPhp?: number;
  sellerSubtotalPhp?: number;
  buyerName?: string;
  status:
    | 'to_pay'
    | 'pending'
    | 'shipped'
    | 'delivered'
    | 'return_requested'
    | 'returned'
    | 'cancelled';
  returnReason?: string;
  createdAt: string;
  items: OrderItemSummary[];
}

export interface RatingBucket {
  stars: number;
  count: number;
  percent: number;
}

export interface ReviewEligibility {
  exists: boolean;
  canReview: boolean;
  isSeller: boolean;
  existingReviewId?: number;
  deliveredOrderId?: number;
  reason: string;
}

export interface ReviewItem {
  id: number;
  productId: number;
  userId: number;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  sellerReply: string;
  sellerRepliedAt: string | null;
  helpfulCount: number;
  hasVotedHelpful: boolean;
  verifiedPurchase: boolean;
  images: string[];
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  canSellerReply: boolean;
}

export interface ReviewsResponse {
  avgRating: number;
  reviewCount: number;
  breakdown: RatingBucket[];
  filteredTotal: number;
  page: number;
  totalPages: number;
  eligibility: ReviewEligibility;
  reviews: ReviewItem[];
}
