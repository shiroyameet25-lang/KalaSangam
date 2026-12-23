import heroCraftImg from '../assets/hero-craft.jpg';
import artisanHandsImg from '../assets/artisan-hands.jpg';
import productPotteryImg from '../assets/product-pottery.jpg';
import productTextileImg from '../assets/product-textile.jpg';
import productBrassImg from '../assets/product-brass.jpg';
import productDupattaImg from '../assets/product-dupatta.jpg';
import productClayPotImg from '../assets/product-clay-pot.jpg';
import productWallArtImg from '../assets/product-wall-art.jpg';
import productBasketImg from '../assets/product-basket.jpg';

/**
 * Centralized local media assets.
 *
 * STRICT OWNERSHIP RULE:
 * Each real product photo below is bound 1-to-1 to the single exact product it
 * depicts inside `src/data/products.js` — never recycled onto unrelated items.
 * Products without a dedicated local studio photo render `CraftVisualPlaceholder`.
 */
export const MEDIA = {
  heroCraft: heroCraftImg,
  artisanHands: artisanHandsImg,
  productPottery: productPotteryImg,
  productTextile: productTextileImg,
  productBrass: productBrassImg,
  productDupatta: productDupattaImg,
  productClayPot: productClayPotImg,
  productWallArt: productWallArtImg,
  productBasket: productBasketImg,
};

export const FALLBACK_PRODUCT_IMAGE = null;
