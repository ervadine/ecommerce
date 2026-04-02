// services/CartService.js
import api from "../api/appApi";

const CartService = {
  // GET /api/cart/items - Get user's cart
  getCart: async () => {
    try {
      console.log('🛒 Fetching cart from API...');
      const response = await api.get('/cart/items');
      console.log('🛒 Cart API Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Get Cart Error:', error);
      throw error;
    }
  },

  // POST /api/cart/add-item - Add item to cart
  addToCart: async (cartData) => {
    try {
      console.log('🛒 Adding to cart:', cartData);
      const response = await api.post('/cart/add-item', cartData);
      console.log('🛒 Add to Cart Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Add to Cart Error:', error);
      throw error;
    }
  },

  // PUT /api/cart/update-item/:itemId - Update cart item quantity
  updateCartItem: async (itemId, quantity) => {
    try {
      console.log('🛒 Updating cart item:', { itemId, quantity });
      const response = await api.put(`/cart/update-item/${itemId}`, { quantity });
      console.log('🛒 Update Cart Item Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Update Cart Item Error:', error);
      throw error;
    }
  },

  // DELETE /api/cart/delete-item/:itemId - Remove item from cart
  removeFromCart: async (itemId) => {
    try {
      console.log('🛒 Removing from cart:', itemId);
      const response = await api.delete(`/cart/delete-item/${itemId}`);
      console.log('🛒 Remove from Cart Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Remove from Cart Error:', error);
      throw error;
    }
  },

  // DELETE /api/cart/clear-items - Clear entire cart
  clearCart: async () => {
    try {
      console.log('🛒 Clearing cart...');
      const response = await api.delete('/cart/clear-items');
      console.log('🛒 Clear Cart Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Clear Cart Error:', error);
      throw error;
    }
  },

  // POST /api/cart/apply-coupon - Apply coupon to cart
  applyCoupon: async (couponData) => {
    try {
      console.log('🛒 Applying coupon:', couponData);
      const response = await api.post('/cart/apply-coupon', couponData);
      console.log('🛒 Apply Coupon Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Apply Coupon Error:', error);
      throw error;
    }
  },

  // DELETE /api/cart/remove-coupon - Remove coupon from cart
  removeCoupon: async () => {
    try {
      console.log('🛒 Removing coupon...');
      const response = await api.delete('/cart/remove-coupon');
      console.log('🛒 Remove Coupon Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Remove Coupon Error:', error);
      throw error;
    }
  },

  // GET /api/cart/summary - Get cart summary
  getCartSummary: async () => {
    try {
      console.log('🛒 Fetching cart summary...');
      const response = await api.get('/cart/summary');
      console.log('🛒 Cart Summary Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Get Cart Summary Error:', error);
      throw error;
    }
  },

  // GET /api/cart/count - Get cart count
  getCartCount: async () => {
    try {
      console.log('🛒 Fetching cart count...');
      const response = await api.get('/cart/count');
      console.log('🛒 Cart Count Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Get Cart Count Error:', error);
      throw error;
    }
  },

  // GET /api/cart/check-product - Check if product is in cart
  checkProductInCart: async (productId, selectedColor, selectedSize) => {
    try {
      console.log('🛒 Checking product in cart:', { productId, selectedColor, selectedSize });
      const response = await api.get('/cart/check-product', {
        params: { productId, selectedColor, selectedSize }
      });
      console.log('🛒 Check Product in Cart Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Check Product in Cart Error:', error);
      throw error;
    }
  },

  // GET /api/cart/validate - Validate cart before checkout
  validateCart: async () => {
    try {
      console.log('🛒 Validating cart...');
      const response = await api.get('/cart/validate');
      console.log('🛒 Validate Cart Response:', response);
      return response;
    } catch (error) {
      console.error('❌ Validate Cart Error:', error);
      throw error;
    }
  }
};

export default CartService;