'use client';

import { X, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';

const priceFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

export function CartDrawer() {
  const { cart, isCartOpen, toggleCart, updateQuantity, removeFromCart, clearCart } =
    useStore();

  if (!isCartOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 p-4">
          <h2 className="text-lg font-bold text-zinc-900">Your Cart</h2>
          <button
            type="button"
            onClick={() => toggleCart(false)}
            aria-label="Close cart"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <p className="text-center text-sm text-zinc-500">Your cart is empty.</p>
          ) : (
            <ul className="space-y-4">
              {cart.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-3 rounded-lg border border-zinc-200 p-3"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-16 w-16 rounded-md object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <span className="text-sm font-semibold text-zinc-900">
                      {product.name}
                    </span>
                    <span className="text-xs text-zinc-500">
                      ${priceFormatter.format(Number(product.price))}
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product.name}`}
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="h-6 w-6 rounded border border-zinc-300 text-xs"
                      >
                        -
                      </button>
                      <span className="text-xs font-medium">{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${product.name}`}
                        disabled={quantity >= product.stock_quantity}
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        className="h-6 w-6 rounded border border-zinc-300 text-xs disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${product.name} from cart`}
                        onClick={() => removeFromCart(product.id)}
                        className="ml-auto text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="space-y-3 border-t border-zinc-200 p-4">
            <div className="flex items-center justify-between text-base font-bold text-zinc-900">
              <span>Subtotal</span>
              <span>${priceFormatter.format(subtotal)}</span>
            </div>
            <button
              onClick={clearCart}
              className="w-full rounded-lg border border-zinc-300 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Clear Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
