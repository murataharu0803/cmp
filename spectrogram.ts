
import { createCanvas } from 'canvas'
import FS from 'fs'

import computeRMS from './rms'

const DB_MIN = -80 // dB floor for color mapping
const DB_MAX = 0

const generateSpectrogramImage = (data: number[][], outputPath: string) => {
  const timeBins = data.length
  const freqBins = data[0].length

  const canvas = createCanvas(timeBins, (freqBins + 1) / 2)
  const ctx = canvas.getContext('2d')
  const imageData = ctx.createImageData(timeBins, (freqBins + 1) / 2)
  const rms = computeRMS(data)

  for (let t = 0; t < timeBins; t++) {
    for (let f = 0; f <= (freqBins - 1) / 2 + 1; f++) {
      const linear = (data[t][f] + data[t][freqBins - f - 1]) / rms / 4
      const db = 20 * Math.log10(linear + 1e-12) // Avoid log(0)
      const limited = Math.max(0, Math.min(1, (db - DB_MIN) / (DB_MAX - DB_MIN)))

      const brightness = Math.floor(limited * 255)
      const i = (((freqBins - 1) / 2 - f) * timeBins + t) * 4

      imageData.data[i + 0] = brightness // R
      imageData.data[i + 1] = brightness // G
      imageData.data[i + 2] = brightness // B
      imageData.data[i + 3] = 255        // A
    }
  }

  ctx.putImageData(imageData, 0, 0)

  const buffer = canvas.toBuffer('image/png')
  FS.writeFileSync(outputPath, buffer)
}

export default generateSpectrogramImage
