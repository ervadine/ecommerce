


import { StyleSheet, Dimensions } from "react-native";
import { colors } from "../constants/colors";
const { width } = Dimensions.get('window');


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.gray500,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    marginBottom: 12,
  },
  retryText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray500,
  },
  imageGallery: {
    position: 'relative',
  },
  galleryImage: {
    width,
    height: width,
    backgroundColor: colors.gray100,
  },
  imagePagination: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gray400,
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: colors.primary,
    width: 16,
  },
  discountBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: colors.error,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  discountText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  productInfo: {
    marginBottom: 24,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginRight: 12,
  },
  comparePrice: {
    fontSize: 18,
    color: colors.gray400,
    textDecorationLine: 'line-through',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  sizeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  sizeButton: {
    borderWidth: 1,
    borderColor: colors.gray300,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  sizeButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  sizeButtonDisabled: {
    backgroundColor: colors.gray100,
    borderColor: colors.gray200,
  },
  sizeButtonText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  sizeButtonTextSelected: {
    color: colors.white,
  },
  sizeButtonTextDisabled: {
    color: colors.gray400,
  },
  colorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorButtonSelected: {
    borderColor: colors.primary,
  },
  selectedColorName: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    marginLeft: 4,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 20,
    minWidth: 40,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  specName: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
  },
  specValue: {
    flex: 2,
    fontSize: 14,
    color: colors.textPrimary,
  },
 wishlistButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.gray100,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  
  // Review section styles
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  writeReviewLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  emptyReviews: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyReviewsText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
    marginTop: 12,
  },
  emptyReviewsSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  reviewSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    marginBottom: 16,
  },
  reviewSummaryRating: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginRight: 16,
  },
  reviewSummaryCount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  reviewItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    paddingVertical: 16,
  },
  reviewItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewUserName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  reviewDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  reviewComment: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  reviewActionText: {
    fontSize: 12,
    color: colors.primary,
    marginLeft: 4,
  },
  viewAllReviewsButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  viewAllReviewsText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  
  // Star rating styles
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: 4,
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 12,
    width: width - 32,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  modalBody: {
    padding: 16,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 8,
    marginTop: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.gray300,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  modalTextArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitReviewButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  submitReviewText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Update bottom bar to support horizontal layout
  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    backgroundColor: colors.white,
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  addToCartButtonDisabled: {
    backgroundColor: colors.gray400,
  },
  addToCartText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  addToCartPrice: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  outOfStockWarning: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FFE5E5',
  padding: 12,
  borderRadius: 8,
  marginBottom: 16,
},
outOfStockText: {
  fontSize: 14,
  color: colors.error,
  marginLeft: 8,
  flex: 1,
},
lowStockWarning: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FFF3E0',
  padding: 12,
  borderRadius: 8,
  marginBottom: 16,
},
lowStockText: {
  fontSize: 14,
  color: '#FF9800',
  marginLeft: 8,
  flex: 1,
},
sizeOutOfStock: {
  fontSize: 10,
  color: colors.gray400,
  marginLeft: 4,
},
colorButtonDisabled: {
  opacity: 0.5,
},
colorOutOfStockOverlay: {
  position: 'absolute',
  width: '100%',
  height: '100%',
  borderRadius: 20,
  backgroundColor: 'rgba(255,255,255,0.6)',
  justifyContent: 'center',
  alignItems: 'center',
},
stockInfo: {
  fontSize: 12,
  color: colors.textSecondary,
  marginTop: 8,
},
reviewsLoader: {
  marginTop: 20,
  marginBottom: 20,
},
closeButton: {
  position: 'absolute',
  top: 40,
  right: 20,
  backgroundColor: 'rgba(0, 0, 0, 0.6)',
  borderRadius: 25,
  width: 50,
  height: 50,
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 999,
},
});


export default styles