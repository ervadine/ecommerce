import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";
import { sizes, responsiveHeight } from "../utils/responsive";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  //////////////////////////////
  // CENTER STATES
  //////////////////////////////
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: sizes.spacing.lg,
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: sizes.spacing.sm,
    fontSize: sizes.fontSize.sm,
    color: colors.gray500,
  },

  errorText: {
    fontSize: sizes.fontSize.md,
    color: colors.error,
    marginBottom: sizes.spacing.sm,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: sizes.spacing.lg,
    paddingVertical: sizes.spacing.sm,
    borderRadius: 8,
    marginTop: sizes.spacing.sm,
  },

  retryText: {
    fontSize: sizes.fontSize.sm,
    color: colors.white,
    fontWeight: '500',
  },

  //////////////////////////////
  // CART LIST
  //////////////////////////////
  cartList: {
    paddingHorizontal: sizes.spacing.md,
    paddingTop: sizes.spacing.md,

    // ✅ critical: space for summary
    paddingBottom: responsiveHeight(140, 150, 160, 180),
  },

  //////////////////////////////
  // CART ITEM
  //////////////////////////////
  cartItem: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: sizes.spacing.md,
    padding: sizes.spacing.sm,
    elevation: 3,
  },

  itemImage: {
    width: responsiveHeight(60, 65, 70, 80),
    height: responsiveHeight(60, 65, 70, 80),
    borderRadius: 8,
    marginRight: sizes.spacing.sm,
    backgroundColor: colors.gray100,
  },

  itemDetails: {
    flex: 1,
  },

  itemName: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
    color: colors.textPrimary,
    marginBottom: 4,
  },

  variantContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },

  itemVariant: {
    fontSize: sizes.fontSize.xs,
    color: colors.textSecondary,
    marginLeft: 4,
  },

  itemPrice: {
    fontSize: sizes.fontSize.sm,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: sizes.spacing.xs,
  },

  itemActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  //////////////////////////////
  // QUANTITY
  //////////////////////////////
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray100,
    borderRadius: 20,
    padding: 4,
  },

  quantityButton: {
    width: responsiveHeight(24, 26, 28, 30),
    height: responsiveHeight(24, 26, 28, 30),
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },

  quantityText: {
    fontSize: sizes.fontSize.sm,
    marginHorizontal: sizes.spacing.sm,
    minWidth: 20,
    textAlign: 'center',
  },

  quantityLoading: {
    marginHorizontal: sizes.spacing.sm,
  },

  removeButton: {
    padding: sizes.spacing.xs,
  },

  //////////////////////////////
  // COUPON
  //////////////////////////////
  couponSection: {
    marginTop: sizes.spacing.sm,
    marginBottom: sizes.spacing.md,
    paddingHorizontal: sizes.spacing.xs,
  },

  addCouponButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: sizes.spacing.sm,
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: 8,
    backgroundColor: colors.white,
  },

  addCouponText: {
    marginLeft: sizes.spacing.xs,
    fontSize: sizes.fontSize.sm,
    color: colors.primary,
    fontWeight: '500',
  },

  couponInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    borderRadius: 8,
    paddingHorizontal: sizes.spacing.sm,
    paddingVertical: sizes.spacing.xs,
  },

  couponInput: {
    flex: 1,
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
    paddingVertical: sizes.spacing.xs,
  },

  applyCouponButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: sizes.spacing.sm,
    paddingVertical: sizes.spacing.xs,
    borderRadius: 6,
    marginLeft: sizes.spacing.xs,
    minWidth: 60,
    alignItems: 'center',
  },

  applyCouponText: {
    color: colors.white,
    fontSize: sizes.fontSize.xs,
    fontWeight: '500',
  },

  appliedCoupon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primaryLight,
    padding: sizes.spacing.sm,
    borderRadius: 8,
  },

  appliedCouponInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  appliedCouponText: {
    marginLeft: sizes.spacing.xs,
    fontSize: sizes.fontSize.sm,
    color: colors.primary,
    fontWeight: '500',
    flexShrink: 1,
  },

  //////////////////////////////
  // SUMMARY (FIXED + RESPONSIVE)
  //////////////////////////////
  summary: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,

    paddingHorizontal: sizes.spacing.md,
    paddingTop: sizes.spacing.sm,
    paddingBottom: sizes.spacing.lg,

    minHeight: responsiveHeight(140, 150, 160, 180),
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: sizes.spacing.sm,
    flexWrap: 'wrap',
  },

  summaryLabel: {
    fontSize: sizes.fontSize.sm,
    color: colors.textSecondary,
    flex: 1,
  },

  summaryValue: {
    fontSize: sizes.fontSize.sm,
    color: colors.textPrimary,
    textAlign: 'right',
    maxWidth: '45%',
  },

  discountValue: {
    color: colors.success,
  },

  totalRow: {
    marginTop: sizes.spacing.sm,
    marginBottom: sizes.spacing.md,
    paddingTop: sizes.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },

  totalLabel: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },

  totalValue: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.primary,
  },

  checkoutButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: sizes.spacing.md,
    alignItems: 'center',
  },

  checkoutButtonText: {
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
    color: colors.white,
  },

  clearCartButton: {
    marginTop: sizes.spacing.sm,
    padding: sizes.spacing.sm,
    alignItems: 'center',
  },

  clearCartText: {
    color: colors.error,
    fontSize: sizes.fontSize.sm,
  },

  //////////////////////////////
  // EMPTY STATE
  //////////////////////////////
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: sizes.spacing.xl,
    backgroundColor: colors.background,
  },

  emptyTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: sizes.spacing.md,
    marginBottom: sizes.spacing.xs,
  },

  emptyText: {
    fontSize: sizes.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: sizes.spacing.lg,
  },

  shopButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: sizes.spacing.lg,
    paddingVertical: sizes.spacing.sm,
  },

  shopButtonText: {
    color: colors.white,
    fontSize: sizes.fontSize.md,
    fontWeight: 'bold',
  },
});

export default styles;