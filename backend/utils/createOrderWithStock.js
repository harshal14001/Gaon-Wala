import Order from "../Models/Order.js";
import Product from "../Models/Products.js";

/**
 * Atomically reserves each line's stock before creating the order. If any line
 * is unavailable or the order cannot be saved, already-reserved quantities are
 * restored so checkout failures do not consume inventory.
 */
export const createOrderWithStock = async (orderData) => {
  const reservations = [];

  try {
    for (const item of orderData.items) {
      const quantity = Number(item.qty);
      if (!Number.isInteger(quantity) || quantity < 1) {
        const error = new Error("Each item quantity must be a positive whole number.");
        error.status = 400;
        throw error;
      }

      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { returnDocument: "after" }
      );

      if (!product) {
        const exists = await Product.exists({ _id: item.productId });
        const error = new Error(exists
          ? `Sorry, there is not enough stock for "${item.title}".`
          : `Product "${item.title}" not found.`);
        error.status = exists ? 400 : 404;
        throw error;
      }

      reservations.push({ productId: product._id, quantity });
    }

    return await Order.create(orderData);
  } catch (error) {
    // Best-effort compensation; log failures for operational follow-up.
    const results = await Promise.allSettled(
      reservations.map(({ productId, quantity }) =>
        Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })
      )
    );
    results.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Stock reservation rollback failed:", result.reason);
      }
    });
    throw error;
  }
};
