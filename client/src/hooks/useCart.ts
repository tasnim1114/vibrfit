import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { CartItem, Product } from "@shared/schema";

export function useCart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get cart items
  const { data: cartItems, isLoading } = useQuery({
    queryKey: ["/api/cart"],
    queryFn: cartApi.getItems,
    retry: false,
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: cartApi.add,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add item to cart",
        variant: "destructive",
      });
    },
  });

  // Update cart item mutation
  const updateCartMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      cartApi.update(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update cart item",
        variant: "destructive",
      });
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: cartApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove item from cart",
        variant: "destructive",
      });
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: cartApi.clear,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to clear cart",
        variant: "destructive",
      });
    },
  });

  // Calculate cart total
  const cartTotal = cartItems?.reduce((total, item) => {
    return total + (parseFloat(item.product.price) * item.quantity);
  }, 0) || 0;

  // Cart item count
  const cartCount = cartItems?.reduce((count, item) => count + item.quantity, 0) || 0;

  return {
    cartItems,
    isLoading,
    cartTotal: cartTotal.toFixed(2),
    cartCount,
    addToCart: (item: { productId: number; quantity: number; size?: string }) =>
      addToCartMutation.mutateAsync(item),
    updateCartItem: (id: number, quantity: number) =>
      updateCartMutation.mutateAsync({ id, quantity }),
    removeFromCart: (id: number) => removeFromCartMutation.mutateAsync(id),
    clearCart: () => clearCartMutation.mutateAsync(),
    isAddingToCart: addToCartMutation.isPending,
    isUpdatingCart: updateCartMutation.isPending,
    isRemovingFromCart: removeFromCartMutation.isPending,
  };
}
