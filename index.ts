import generateCompareSpectrogramImage from './cmpSpectrogram';
import fft from './fft';
import generateSpectrogramImage from './spectrogram';

const OFFSET_1 = 23164 - 22198 // samples
const TAIL_1 = 11095708 - 10958227 // samples
const OFFSET_2 = 23164 // samples
const TAIL_2 = 0 // samples
const OFFSET_3 = 0
const TAIL_3 = 11304074 - 10958227


const analyze = async(fileName: string, offsetSamples = 0, tailSamples = 0) => {
  console.log(`Analyzing ${fileName}...`)
  const {
    magnitudes,
    freqBins,
    timeBins,
  } = await fft(fileName + '.wav', offsetSamples, tailSamples);
  console.log(timeBins, 'Time bins x', freqBins, 'Frequency bins');
  generateSpectrogramImage(magnitudes, fileName + '.png')
  return magnitudes
}

const main = async() => {
  const coverMags = await analyze('cover', OFFSET_1, TAIL_1)
  const ogMags = await analyze('og', OFFSET_2, TAIL_2)
  const cover2Mags = await analyze('cover2', OFFSET_3, TAIL_3)
  await generateCompareSpectrogramImage(coverMags, ogMags, 'cover')
  await generateCompareSpectrogramImage(cover2Mags, ogMags, 'cover2')
  console.log('Analysis complete.')
}

main()