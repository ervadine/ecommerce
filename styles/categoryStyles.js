import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  categoryList: {
    padding: 16,
  },
  categoryCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryImage: {
    width: '100%',
    height: 150,
  },
  categoryContent: {
    flexDirection: 'row',
    padding: 16,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  productCount: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  subcategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  subcategoryTag: {
    backgroundColor: colors.gray100,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  subcategoryText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  moreText: {
    fontSize: 12,
    color: colors.gray400,
    marginLeft: 4,
  },
  arrowContainer: {
    justifyContent: 'center',
    paddingLeft: 16,
  },
  arrow: {
    fontSize: 24,
    color: colors.gray400,
  },
   centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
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
});


export default styles