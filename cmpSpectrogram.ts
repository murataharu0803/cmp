
import { createCanvas } from 'canvas'
import FS from 'fs'

import computeRMS from './rms'

const DB_MIN = -80 // dB floor for color mapping
const DB_MAX = 0

const generateCompareSpectrogramImage = (data: number[][], data2: number[][], fileName: string) => {
  const timeBins = data.length
  const freqBins = data[0].length

  const canvas = createCanvas(timeBins, (freqBins + 1) / 2)
  const ctx = canvas.getContext('2d')
  const imageData = ctx.createImageData(timeBins, (freqBins + 1) / 2)
  const rms = computeRMS(data)
  const rms2 = computeRMS(data2)

  let maxDiff = -Infinity
  let minDiff = Infinity
  let avgDiff = 0
  let stddevDiff = 0
  let total = 0

  for (let t = 0; t < timeBins; t++) {
    for (let f = 0; f <= (freqBins - 1) / 2 + 1; f++) {
      const linear = (data[t][f] + data[t][freqBins - f - 1]) / rms / 4
      const db = 20 * Math.log10(linear + 1e-12) // Avoid log(0)
      const linear2 = (data2[t][f] + data2[t][freqBins - f - 1]) / rms2 / 4
      const db2 = 20 * Math.log10(linear2 + 1e-12) // Avoid log(0)

      const diff = db - db2
      if (f > 3 && f < 400) {
        maxDiff = Math.max(maxDiff, diff)
        minDiff = Math.min(minDiff, diff)
        avgDiff += diff
        stddevDiff += diff * diff
        total ++
      }

      const limited = Math.max(-1, Math.min(1, diff / (DB_MAX - DB_MIN)))

      const brightness = Math.floor(limited * 255)
      const i = (((freqBins - 1) / 2 - f) * timeBins + t) * 4

      imageData.data[i + 0] = Math.max(0, brightness) // R
      imageData.data[i + 1] = Math.max(0, -brightness) // G
      imageData.data[i + 2] = 0 // B
      imageData.data[i + 3] = 255        // A
    }
  }

  ctx.putImageData(imageData, 0, 0)

  const buffer = canvas.toBuffer('image/png')
  FS.writeFileSync(fileName + '.png', buffer)

  avgDiff /= total
  stddevDiff = Math.sqrt(stddevDiff / total - avgDiff * avgDiff)
  console.log(`diff range: [${minDiff.toFixed(2)}, ${maxDiff.toFixed(2)}], avg: ${avgDiff.toFixed(2)}, stddev: ${stddevDiff.toFixed(2)}`)
}

export default generateCompareSpectrogramImage
