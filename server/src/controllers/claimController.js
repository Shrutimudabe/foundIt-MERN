import Claim from '../models/Claim.js';
import Item from '../models/Item.js';
export async function createClaim(req, res) {
  const item = await Item.findById(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (item.type !== 'found') return res.status(400).json({ message: 'Claims can only be submitted for found items' });
  if (item.status !== 'open') return res.status(409).json({ message: 'This item is no longer open for claims' });
  if (String(item.owner) === req.user.id) return res.status(400).json({ message: 'You cannot claim your own report' });
  const claim = await Claim.create({ item: item.id, claimant: req.user.id, message: req.body.message, proof: req.body.proof || '' });
  res.status(201).json({ claim });
}
export async function myClaims(req, res) {
  const claims = await Claim.find({ $or: [{ claimant: req.user.id }] }).populate({ path: 'item', select: 'title type category location status owner', populate: { path: 'owner', select: 'name' } }).sort({ createdAt: -1 });
  const received = await Claim.find().populate({ path: 'item', match: { owner: req.user.id }, select: 'title type category location status' }).populate('claimant','name email').sort({ createdAt: -1 });
  res.json({ claims, received: received.filter(c => c.item) });
}
export async function updateClaim(req, res) {
  const claim = await Claim.findById(req.params.id).populate('item');
  if (!claim) return res.status(404).json({ message: 'Claim not found' });
  if (String(claim.item.owner) !== req.user.id) return res.status(403).json({ message: 'Only the reporter can review this claim' });
  if (!['approved','rejected'].includes(req.body.status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
  if (claim.status !== 'pending') return res.status(409).json({ message: 'This claim has already been reviewed' });
  claim.status = req.body.status; await claim.save();
  if (req.body.status === 'approved') { claim.item.status = 'resolved'; await claim.item.save(); }
  res.json({ claim });
}
