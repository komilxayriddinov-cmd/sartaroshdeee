import { readDB } from '../services/storageService.js';

export function getPublicShopData(req, res) {
  const db = readDB();
  res.json({
    shopSettings: db.shopSettings,
    services: db.services,
    reviews: db.reviews,
  });
}

export function getAllServices(req, res) {
  const db = readDB();
  res.json(db.services);
}
