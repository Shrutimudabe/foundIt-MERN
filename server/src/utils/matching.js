const normalize = value => value.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2);
export function scoreMatch(source, candidate) {
  if (source.type === candidate.type || source.category !== candidate.category) return 0;
  let score = 35;
  const a = new Set(normalize(`${source.title} ${source.description}`));
  const b = new Set(normalize(`${candidate.title} ${candidate.description}`));
  const union = new Set([...a, ...b]);
  const overlap = [...a].filter(w => b.has(w)).length;
  const similarity = union.size ? overlap / union.size : 0;
  score += Math.round(similarity * 35);
  if (source.location.toLowerCase().trim() === candidate.location.toLowerCase().trim()) score += 20;
  else if (source.location.toLowerCase().includes(candidate.location.toLowerCase()) || candidate.location.toLowerCase().includes(source.location.toLowerCase())) score += 10;
  const days = Math.abs(new Date(source.eventDate) - new Date(candidate.eventDate)) / 86400000;
  score += days <= 1 ? 10 : days <= 3 ? 6 : days <= 7 ? 2 : 0;
  return Math.min(score, 100);
}
