import React, { createContext, useState, useContext } from 'react';
import { createCartItemFromProduct, calculateCartTotals } from '../utils/dummyData';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartVisible, setCartVisible] = useState(false);
  const [orders, setOrders] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [savedPaymentMethods, setSavedPaymentMethods] = useState([]);

  const addToCart = (product, variant, quantity = 1) => {
    const newItem = createCartItemFromProduct(product, variant, quantity);
    setCartItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(
        item => item.productId === newItem.productId && 
                item.variantId === newItem.variantId &&
                item.sizeValue === newItem.sizeValue &&
                item.colorValue === newItem.colorValue
      );

      if (existingItemIndex > -1) {
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += quantity;
        return updatedItems;
      } else {
        return [...prevItems, newItem];
      }
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Order management
  const createOrder = (orderData) => {
    const newOrder = {
      id: `ORD${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      ...orderData,
      status: 'pending',
      statusHistory: [
        {
          status: 'pending',
          timestamp: new Date().toISOString(),
          note: 'Order placed successfully'
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId, status, note = '') => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const updatedOrder = {
          ...order,
          status,
          updatedAt: new Date().toISOString(),
          statusHistory: [
            ...order.statusHistory,
            {
              status,
              timestamp: new Date().toISOString(),
              note
            }
          ]
        };
        return updatedOrder;
      }
      return order;
    }));
  };

  const cancelOrder = (orderId) => {
    updateOrderStatus(orderId, 'cancelled', 'Order cancelled by customer');
  };

  // Address management
  const addAddress = (address) => {
    const newAddress = {
      id: `addr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      ...address,
      isDefault: savedAddresses.length === 0,
    };
    setSavedAddresses(prev => [...prev, newAddress]);
  };

  const updateAddress = (addressId, updatedAddress) => {
    setSavedAddresses(prev => prev.map(addr => 
      addr.id === addressId ? { ...addr, ...updatedAddress } : addr
    ));
  };

  const deleteAddress = (addressId) => {
    setSavedAddresses(prev => prev.filter(addr => addr.id !== addressId));
  };

  const setDefaultAddress = (addressId) => {
    setSavedAddresses(prev => prev.map(addr => ({
      ...addr,
      isDefault: addr.id === addressId
    })));
  };

  // Payment method management
  const addPaymentMethod = (paymentMethod) => {
    const newPaymentMethod = {
      id: `pm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      ...paymentMethod,
      isDefault: savedPaymentMethods.length === 0,
    };
    setSavedPaymentMethods(prev => [...prev, newPaymentMethod]);
  };

  const deletePaymentMethod = (paymentMethodId) => {
    setSavedPaymentMethods(prev => prev.filter(pm => pm.id !== paymentMethodId));
  };

  const setDefaultPaymentMethod = (paymentMethodId) => {
    setSavedPaymentMethods(prev => prev.map(pm => ({
      ...pm,
      isDefault: pm.id === paymentMethodId
    })));
  };

  const totals = calculateCartTotals(cartItems);
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const value = {
    cartItems,
    cartItemCount,
    totals,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartVisible,
    setCartVisible,
    orders,
    createOrder,
    updateOrderStatus,
    cancelOrder,
    savedAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    savedPaymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};