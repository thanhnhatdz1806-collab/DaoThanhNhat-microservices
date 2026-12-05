const DEFAULT_IMAGES = {
  1: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600",
  2: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600",
  3: "https://images.unsplash.com/photo-1582293041079-7814c2f12063?w=600",
  4: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600",
  5: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600",
  6: "https://images.unsplash.com/photo-1551030173-122aabc4489c?w=600",
  7: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=600",
  8: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=600",
  9: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600",
  10: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600",
  11: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600",
  12: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600",
  13: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
  14: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600",
  15: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600"
};

export const FALLBACK_COFFEE_IMAGE =
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600";

export function getProductImage(product) {
  if (!product) return FALLBACK_COFFEE_IMAGE;
  return product.imageUrl || DEFAULT_IMAGES[product.id] || FALLBACK_COFFEE_IMAGE;
}
