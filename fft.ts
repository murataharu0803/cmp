import FS from 'fs'
import WaveFFT from 'wavefft'
import { WaveFile } from 'wavefile'

const FFT_SIZE = 4096
const HOP_SIZE = FFT_SIZE / 2

const analyze = async(fileName: string, offsetSamples = 0, tailSamples = 0) => {
  const file = FS.readFileSync(fileName)
  const wav = new WaveFile(file)
  const fmt = wav.fmt as any
  console.log(fmt)
  const buffer = wav.getSamples(true, Float32Array)
  const monoBuffer = new Float32Array(buffer.length / 2)
  for (let i = 0; i < monoBuffer.length; i ++)
    monoBuffer[i] = (buffer[i * 2] + buffer[i * 2 + 1]) / 2
  const sliced = monoBuffer.slice(offsetSamples, monoBuffer.length - tailSamples)
  console.log(buffer.length, monoBuffer.length, sliced.length, 'samples')
  const fft = new WaveFFT(FFT_SIZE)
  await fft.init()
  const {
    magnitudes,
    freqBins,
    timeBins,
    maxMagnitude,
  } = fft.stft(sliced, {
    fftSize: FFT_SIZE,
    hopSize: HOP_SIZE,
  })
  fft.dispose()

  return {
    magnitudes,
    maxMagnitude,
    freqBins,
    timeBins,
  }
}

export default analyze
