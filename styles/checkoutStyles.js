import { StyleSheet, Platform } from "react-native";
import { colors } from "../constants/colors";
import { sizes, responsiveHeight, isSmallDevice, isTablet } from "../utils/responsive";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: sizes.spacing.xl,
  },
  emptyTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: sizes.spacing.md,
    marginBottom: sizes.spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: sizes.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: sizes.spacing.xl,
    paddingHorizontal: sizes.spacing.md,
  },
  shopButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: sizes.spacing.xl,
    paddingVertical: sizes.spacing.md,
    borderRadius: 25,
    minHeight: sizes.buttonHeight,
  },
  shopButtonText: {
    color: colors.white,
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
  },
  
  // Progress Wrapper - Container for both desktop and mobile step indicators
  progressWrapper: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  
  // Desktop/Tablet Progress Container (visible on larger devices)
  progressContainerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: isSmallDevice ? sizes.spacing.md : sizes.spacing.xl,
    paddingVertical: sizes.spacing.md,
    display: isTablet ? 'flex' : isSmallDevice ? 'none' : 'flex',
  },
  
  // Mobile Progress Container (visible on small devices)
  progressContainerMobile: {
    paddingHorizontal: sizes.spacing.md,
    paddingVertical: sizes.spacing.sm,
    display: isSmallDevice && !isTablet ? 'flex' : 'none',
  },
  
  // Mobile Step Selector Button
  mobileStepSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: sizes.spacing.md,
    backgroundColor: colors.gray50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  
  mobileStepInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  mobileStepCircle: {
    width: responsiveHeight(32, 34, 36, 38),
    height: responsiveHeight(32, 34, 36, 38),
    borderRadius: responsiveHeight(16, 17, 18, 19),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: sizes.spacing.md,
  },
  
  mobileStepNumber: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.white,
  },
  
  mobileStepTitle: {
    fontSize: sizes.fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  
  // Mobile Steps Dropdown
  mobileStepsDropdown: {
    marginTop: sizes.spacing.sm,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray200,
    overflow: 'hidden',
  },
  
  mobileStepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: sizes.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  
  mobileStepItemLast: {
    borderBottomWidth: 0,
  },
  
  mobileStepItemActive: {
    backgroundColor: colors.primaryLight + '20',
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  
  mobileStepItemCompleted: {
    opacity: 0.7,
  },
  
  mobileStepItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sizes.spacing.md,
  },
  
  mobileStepItemTitle: {
    fontSize: sizes.fontSize.md,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  
  mobileStepItemTitleActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  
  // Original progress styles (keep for compatibility)
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: isSmallDevice ? sizes.spacing.md : sizes.spacing.xl,
    paddingVertical: sizes.spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    flexWrap: 'wrap',
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressCircle: {
    width: responsiveHeight(30, 32, 34, 36),
    height: responsiveHeight(30, 32, 34, 36),
    borderRadius: responsiveHeight(15, 16, 17, 18),
    backgroundColor: colors.gray200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: sizes.spacing.xs,
  },
  progressCircleActive: {
    backgroundColor: colors.primary,
  },
  progressText: {
    fontSize: sizes.fontSize.sm,
    fontWeight: 'bold',
    color: colors.gray600,
  },
  progressTextActive: {
    color: colors.white,
  },
  progressLabel: {
    fontSize: isSmallDevice ? sizes.fontSize.xs : sizes.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  progressLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.gray200,
    marginHorizontal: sizes.spacing.xs,
    minWidth: 20,
  },
  progressLineActive: {
    backgroundColor: colors.primary,
  },
  
  content: {
    flex: 1,
    padding: isSmallDevice ? sizes.spacing.md : sizes.spacing.lg,
  },
  sectionTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: sizes.spacing.md,
  },
  shippingTitle: {
    marginTop: sizes.spacing.xl,
  },
  addressCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: sizes.spacing.md,
    marginBottom: sizes.spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedCard: {
    borderColor: colors.primary,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: sizes.spacing.sm,
  },
  addressName: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginRight: sizes.spacing.sm,
  },
  defaultBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: sizes.spacing.sm,
    paddingVertical: sizes.spacing.xs,
    borderRadius: 4,
  },
  defaultText: {
    fontSize: sizes.fontSize.xs,
    color: colors.primaryDark,
    fontWeight: '500',
  },
  addressText: {
    fontSize: sizes.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: sizes.spacing.xs,
  },
  addressPhone: {
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
    marginTop: sizes.spacing.xs,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: sizes.spacing.md,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    marginBottom: sizes.spacing.md,
    minHeight: sizes.buttonHeight,
  },
  addButtonText: {
    marginLeft: sizes.spacing.sm,
    fontSize: sizes.fontSize.sm,
    color: colors.primary,
    fontWeight: '500',
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: sizes.spacing.md,
    marginBottom: sizes.spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  methodInfo: {
    flex: 1,
    marginRight: sizes.spacing.sm,
  },
  methodName: {
    fontSize: sizes.fontSize.md,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: sizes.spacing.xs,
  },
  methodDays: {
    fontSize: sizes.fontSize.xs,
    color: colors.textSecondary,
  },
  methodPrice: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.primary,
    marginRight: sizes.spacing.md,
  },
  paymentCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: sizes.spacing.md,
    marginBottom: sizes.spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  paymentInfo: {
    flex: 1,
    marginLeft: sizes.spacing.md,
  },
  paymentName: {
    fontSize: sizes.fontSize.md,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: sizes.spacing.xs,
  },
  paymentDetails: {
    fontSize: sizes.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: sizes.spacing.xs,
  },
  paymentExpiry: {
    fontSize: sizes.fontSize.xs,
    color: colors.gray400,
  },
  notesInput: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: sizes.spacing.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  selectedIcon: {
    position: 'absolute',
    top: sizes.spacing.md,
    right: sizes.spacing.md,
  },
  reviewSection: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: sizes.spacing.md,
    marginBottom: sizes.spacing.md,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sizes.spacing.md,
    flexWrap: 'wrap',
  },
  reviewLabel: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  editText: {
    fontSize: sizes.fontSize.sm,
    color: colors.primary,
    paddingVertical: sizes.spacing.xs,
  },
  reviewName: {
    fontSize: sizes.fontSize.md,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: sizes.spacing.xs,
  },
  reviewText: {
    fontSize: sizes.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: sizes.spacing.xs,
  },
  reviewPayment: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  reviewPaymentText: {
    marginLeft: sizes.spacing.sm,
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
  },
  reviewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: sizes.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  reviewItemInfo: {
    flex: 1,
    marginRight: sizes.spacing.md,
  },
  reviewItemName: {
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
    marginBottom: sizes.spacing.xs,
  },
  reviewItemMeta: {
    fontSize: sizes.fontSize.xs,
    color: colors.textSecondary,
  },
  reviewItemPrice: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
    color: colors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: sizes.spacing.sm,
    flexWrap: 'wrap',
  },
  summaryLabel: {
    fontSize: sizes.fontSize.sm,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
  },
  totalRow: {
    marginTop: sizes.spacing.sm,
    paddingTop: sizes.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  totalLabel: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.primary,
  },
  bottomBar: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    padding: sizes.spacing.md,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sizes.spacing.md,
    flexWrap: 'wrap',
  },
  totalAmount: {
    fontSize: sizes.fontSize.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: sizes.spacing.md,
  },
  backButton: {
    flex: 1,
    backgroundColor: colors.gray100,
    borderRadius: 8,
    padding: sizes.spacing.md,
    alignItems: 'center',
    minHeight: sizes.buttonHeight,
  },
  backButtonText: {
    fontSize: sizes.fontSize.md,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  nextButton: {
    flex: 2,
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: sizes.spacing.md,
    alignItems: 'center',
    minHeight: sizes.buttonHeight,
  },
  placeOrderButton: {
    backgroundColor: colors.success,
  },
  disabledButton: {
    opacity: 0.6,
  },
  nextButtonText: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: sizes.spacing.xl,
    width: isSmallDevice ? '92%' : '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sizes.spacing.xl,
  },
  modalTitle: {
    fontSize: sizes.fontSize.xl,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  modalInputGroup: {
    marginBottom: sizes.spacing.md,
  },
  modalLabel: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: sizes.spacing.sm,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: 8,
    padding: sizes.spacing.md,
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
    height: sizes.inputHeight,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: sizes.spacing.md,
  },
  modalHalfInput: {
    flex: 0.48,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: sizes.spacing.xl,
    gap: sizes.spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: sizes.spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: sizes.buttonHeight,
  },
  modalCancelButton: {
    backgroundColor: colors.gray100,
  },
  modalConfirmButton: {
    backgroundColor: colors.primary,
  },
  modalCancelButtonText: {
    color: colors.textPrimary,
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
  },
  modalConfirmButtonText: {
    color: colors.white,
    fontSize: sizes.fontSize.sm,
    fontWeight: '600',
  },
  reviewItemCard: {
    flexDirection: 'row',
    marginBottom: sizes.spacing.md,
    paddingVertical: sizes.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  reviewItemImage: {
    width: responsiveHeight(70, 75, 80, 90),
    height: responsiveHeight(70, 75, 80, 90),
    borderRadius: 8,
    backgroundColor: colors.gray100,
  },
  reviewItemImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray100,
  },
  reviewItemInfo: {
    flex: 1,
    marginLeft: sizes.spacing.md,
    justifyContent: 'center',
  },
  reviewItemName: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
    color: colors.gray800,
    marginBottom: sizes.spacing.sm,
  },
  reviewItemAttributes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: sizes.spacing.md,
  },
  reviewItemAttribute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sizes.spacing.xs,
  },
  reviewItemMeta: {
    fontSize: sizes.fontSize.xs,
    color: colors.gray600,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.gray300,
  },
  reviewItemPriceContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  reviewItemPrice: {
    fontSize: sizes.fontSize.md,
    fontWeight: '600',
    color: colors.primary,
  },
  reviewItemUnitPrice: {
    fontSize: sizes.fontSize.xs,
    color: colors.gray500,
    marginTop: sizes.spacing.xs,
  },
  freeShippingMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successLight || '#d4edda',
    padding: sizes.spacing.sm,
    borderRadius: 8,
    marginVertical: sizes.spacing.sm,
    gap: sizes.spacing.sm,
  },
  freeShippingText: {
    fontSize: sizes.fontSize.xs,
    color: colors.success || '#28a745',
    flex: 1,
  },
  orderNotesText: {
    fontSize: sizes.fontSize.sm,
    color: colors.gray700,
    marginTop: sizes.spacing.sm,
    fontStyle: 'italic',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  loadingText: {
    marginTop: sizes.spacing.md,
    fontSize: sizes.fontSize.sm,
    color: colors.primary,
    fontWeight: '500',
  },
  paymentToggleContainer: {
    flexDirection: 'row',
    marginBottom: sizes.spacing.xl,
    borderRadius: 10,
    backgroundColor: colors.gray100,
    padding: sizes.spacing.xs,
  },
  paymentToggleButton: {
    flex: 1,
    paddingVertical: sizes.spacing.md,
    alignItems: 'center',
    borderRadius: 8,
  },
  paymentToggleActive: {
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  paymentToggleText: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
    color: colors.gray600,
  },
  paymentToggleTextActive: {
    color: colors.primary,
  },
  noCardContainer: {
    alignItems: 'center',
    paddingVertical: sizes.spacing.xxl,
    paddingHorizontal: sizes.spacing.xl,
    backgroundColor: colors.gray50,
    borderRadius: 12,
    marginBottom: sizes.spacing.xl,
  },
  noCardText: {
    fontSize: sizes.fontSize.md,
    fontWeight: '600',
    color: colors.gray700,
    marginTop: sizes.spacing.md,
  },
  noCardSubtext: {
    fontSize: sizes.fontSize.sm,
    color: colors.gray500,
    textAlign: 'center',
    marginTop: sizes.spacing.sm,
    marginBottom: sizes.spacing.xl,
  },
  addCardButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: sizes.spacing.xl,
    paddingVertical: sizes.spacing.md,
    borderRadius: 8,
    minHeight: sizes.buttonHeight,
  },
  addCardButtonText: {
    color: colors.white,
    fontSize: sizes.fontSize.sm,
    fontWeight: '600',
  },
  newCardContainer: {
    alignItems: 'center',
    paddingVertical: sizes.spacing.xxl,
    paddingHorizontal: sizes.spacing.xl,
    backgroundColor: colors.gray50,
    borderRadius: 12,
    marginBottom: sizes.spacing.xl,
  },
  newCardTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.gray800,
    marginTop: sizes.spacing.md,
    textAlign: 'center',
  },
  newCardSubtext: {
    fontSize: sizes.fontSize.sm,
    color: colors.gray600,
    textAlign: 'center',
    marginTop: sizes.spacing.sm,
    marginBottom: sizes.spacing.md,
  },
  stripeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success + '20',
    paddingHorizontal: sizes.spacing.md,
    paddingVertical: sizes.spacing.sm,
    borderRadius: 20,
    marginTop: sizes.spacing.sm,
  },
  stripeBadgeText: {
    fontSize: sizes.fontSize.xs,
    color: colors.success,
    marginLeft: sizes.spacing.sm,
    fontWeight: '500',
  },
  savedCardBadge: {
    backgroundColor: colors.success + '20',
    paddingHorizontal: sizes.spacing.sm,
    paddingVertical: sizes.spacing.xs,
    borderRadius: 6,
    marginLeft: sizes.spacing.sm,
  },
  savedCardBadgeText: {
    fontSize: sizes.fontSize.xs,
    color: colors.success,
    fontWeight: '500',
  },
});

export default styles;