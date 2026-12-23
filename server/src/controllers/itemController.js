import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import { scoreMatch } from '../utils/matching.js';
const allowed = ['type','title','description','category','location','eventDate'];
export async function createItem(req, res) {
  const data = Object.fromEntries(allowed.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
  if (req.file) data.imageUrl = `/uploads/${req.file.filename}`;
  const item = await Item.create({ ...data, owner: req.user.id });
  res.status(201).json({ item });
}
export async function listItems(req, res) {
  const { q, type, category, status = 'open', page = 1, limit = 12 } = req.query;
  const filter = {};
  if (['lost','found'].includes(type)) filter.type = type;
  if (category) filter.category = category;
  if (status !== 'all') filter.status = status;
  if (q?.trim()) filter.$text = { $search: q.trim() };
  const safePage = Math.max(1, Number(page) || 1), safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const [items, total] = await Promise.all([Item.find(filter).populate('owner','name').sort({ createdAt: -1 }).skip((safePage-1)*safeLimit).limit(safeLimit), Item.countDocuments(filter)]);
  res.json({ items, pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total/safeLimit) } });
}
export async function getItem(req, res) {
  const item = await Item.findById(req.params.id).populate('owner','name email');
  if (!item) return res.status(404).json({ message: 'Item not found' });
  res.json({ item });
}
export async function updateItem(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (String(item.owner) !== req.user.id) return res.status(403).json({ message: 'You can only edit your own report' });
  const fields = ['title','description','category','location','eventDate'];
  fields.forEach(k => { if (req.body[k] !== undefined) item[k] = req.body[k]; });
  if (req.file) item.imageUrl = `/uploads/${req.file.filename}`;
  await item.save(); res.json({ item });
}
export async function deleteItem(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (String(item.owner) !== req.user.id) return res.status(403).json({ message: 'You can only delete your own report' });
  await Claim.deleteMany({ item: item.id }); await item.deleteOne();
  res.json({ message: 'Report deleted' });
}
export async function myItems(req, res) {
  const items = await Item.find({ owner: req.user.id }).sort({ createdAt: -1 });
  res.json({ items });
}
export async function matches(req, res) {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  const candidates = await Item.find({ _id: { $ne: item.id }, type: item.type === 'lost' ? 'found' : 'lost', category: item.category, status: 'open' }).limit(100);
  const results = candidates.map(candidate => ({ item: candidate, score: scoreMatch(item, candidate) })).filter(x => x.score >= 35).sort((a,b) => b.score-a.score).slice(0,10);
  res.json({ matches: results });
}
