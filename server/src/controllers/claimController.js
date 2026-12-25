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
  // Claims submitted by the logged-in user
  const claims = await Claim.find({ claimant: req.user.id })
    .populate({
      path: 'item',
      select: 'title type category location status owner',
      populate: {
        path: 'owner',
        select: 'name'
      }
    })
    .sort({ createdAt: -1 });

  // Claims received by the logged-in user's found items
  // Do not expose claimant email before approval.
  const received = await Claim.find()
    .populate({
      path: 'item',
      match: { owner: req.user.id },
      select: 'title type category location status'
    })
    .populate('claimant', 'name')
    .sort({ createdAt: -1 });

  res.json({
    claims,
    received: received.filter(c => c.item)
  });
}

export async function updateClaim(req, res) {
  const claim = await Claim.findById(req.params.id).populate('item');

  if (!claim) {
    return res.status(404).json({ message: 'Claim not found' });
  }

  if (!claim.item) {
    return res.status(404).json({ message: 'Associated item not found' });
  }

  if (String(claim.item.owner) !== req.user.id) {
    return res.status(403).json({
      message: 'Only the reporter can review this claim'
    });
  }

  if (!['approved', 'rejected'].includes(req.body.status)) {
    return res.status(400).json({
      message: 'Status must be approved or rejected'
    });
  }

  if (claim.status !== 'pending') {
    return res.status(409).json({
      message: 'This claim has already been reviewed'
    });
  }

  if (req.body.status === 'approved' && claim.item.status !== 'open') {
    return res.status(409).json({
      message: 'This item is no longer available for approval'
    });
  }

  claim.status = req.body.status;
  await claim.save();

  if (req.body.status === 'approved') {
    // The claim is approved, but physical handover is not yet confirmed.
    claim.item.status = 'claimed';
    await claim.item.save();
  }

  res.json({ claim });
}

// Contact exchange: accessible only to the finder and approved claimant.
export async function getClaimContacts(req, res) {
  const claim = await Claim.findById(req.params.id)
    .populate({
      path: 'item',
      select: 'title owner',
      populate: {
        path: 'owner',
        select: 'name email'
      }
    })
    .populate('claimant', 'name email');

  if (!claim || !claim.item) {
    return res.status(404).json({ message: 'Claim not found' });
  }

  if (claim.status !== 'approved') {
    return res.status(403).json({
      message: 'Contact details are available only after claim approval'
    });
  }

  const userId = req.user.id;
  const finderId = String(claim.item.owner._id);
  const claimantId = String(claim.claimant._id);

  const isFinder = userId === finderId;
  const isClaimant = userId === claimantId;

  if (!isFinder && !isClaimant) {
    return res.status(403).json({
      message: 'You are not authorized to view these contact details'
    });
  }

  res.json({
    item: claim.item.title,
    finder: {
      name: claim.item.owner.name,
      email: claim.item.owner.email
    },
    claimant: {
      name: claim.claimant.name,
      email: claim.claimant.email
    }
  });
}
