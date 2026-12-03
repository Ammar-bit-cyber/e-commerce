"use client";

const getImageSrc = (url) => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("/")) return url;
  return `/${url}`;
};

export default function CartPanel({
  cart,
  onClose,
  onClear,
  onRemove,
  onPlaceOrder,
  placingOrder,
}) {
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0
  );

  return (
    <>
      <button
        type="button"
        className="cartBackdrop"
        aria-label="Close cart"
        onClick={onClose}
      />

      <div
        id="cart"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="fixed bottom-24 right-4 z-[70] w-[calc(100vw-2rem)] max-w-sm"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">
              Your cart
              {cart.length > 0 && (
                <span className="ml-1 text-sm font-medium text-slate-500">
                  ({cart.length})
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="text-sm text-slate-600 hover:text-slate-900"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onClear}
                className="text-sm text-red-600 hover:text-red-700"
              >
                Clear
              </button>
            </div>
          </div>

          <ul className="mt-4 max-h-72 space-y-2 overflow-auto">
            {cart.length === 0 ? (
              <li className="cartEmpty">
                <span className="cartEmptyIcon" aria-hidden="true">
                  🛍️
                </span>
                <span>Your cart is empty.</span>
                <span className="cartEmptyHint">
                  Add a product to get started.
                </span>
              </li>
            ) : (
              cart.map((item, index) => {
                const label =
                  item.name || item.title || `Item ${index + 1}`;
                const image = item.imageurl || item.image;

                return (
                  <li
                    key={`${item._id || label}-${index}`}
                    className="cartItem flex items-center gap-3 text-sm"
                  >
                    <span className="cartItemThumb">
                      {image ? (
                        <img src={getImageSrc(image)} alt="" />
                      ) : (
                        "📦"
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="cartItemName" title={label}>
                        {label}
                      </span>
                      <span className="cartItemPrice">
                        {item.price ? `$${Number(item.price).toFixed(2)}` : ""}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      aria-label={`Remove ${label} from cart`}
                      title="Remove item"
                      className="cartRemoveBtn"
                    >
                      ×
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          {cart.length > 0 && (
            <div className="cartFooter">
              <div className="cartTotal">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button
                type="button"
                onClick={onPlaceOrder}
                disabled={placingOrder}
                className="cartCheckoutBtn"
              >
                {placingOrder ? "Placing order..." : "Place order"}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
