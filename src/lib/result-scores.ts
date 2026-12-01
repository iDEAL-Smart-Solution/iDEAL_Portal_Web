export type ScoreEntry = {
  firstCA: number; secondCA: number; thirdCA: number; exam: number;
  firstMaximum: number; secondMaximum: number; thirdMaximum: number; examMaximum: number;
}
export const emptyScores = (): ScoreEntry => ({ firstCA: 0, secondCA: 0, thirdCA: 0, exam: 0, firstMaximum: 0, secondMaximum: 0, thirdMaximum: 0, examMaximum: 0 })
export type ScoreShare = { caShare: number; examShare: number }
export function calculateScores(scores: ScoreEntry, share: ScoreShare | null) {
  if (!share) return null
  const pairs = [[scores.firstCA, scores.firstMaximum], [scores.secondCA, scores.secondMaximum], [scores.thirdCA, scores.thirdMaximum], [scores.exam, scores.examMaximum]]
  if (pairs.some(([score, max]) => !Number.isFinite(score) || !Number.isFinite(max) || score < 0 || max < 0 || score > max)) return null
  const maximum = scores.firstMaximum + scores.secondMaximum + scores.thirdMaximum
  if ((share.caShare > 0 && maximum <= 0) || (share.examShare > 0 && scores.examMaximum <= 0)) return null
  const ca = maximum > 0 ? (scores.firstCA + scores.secondCA + scores.thirdCA) / maximum * share.caShare : 0
  const exam = scores.examMaximum > 0 ? scores.exam / scores.examMaximum * share.examShare : 0
  return { ca, exam, total: Math.round((ca + exam + Number.EPSILON) * 100) / 100 }
}
export const maximaPayload = (scores: ScoreEntry) => ({ first_CA_Maximum: scores.firstMaximum, second_CA_Maximum: scores.secondMaximum, third_CA_Maximum: scores.thirdMaximum, exam_Maximum: scores.examMaximum })
