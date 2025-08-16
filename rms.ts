const rms = (arr: number[][]) => {
  let sum = 0;
  let count = 0;

  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr[i].length; j++) {
      sum += arr[i][j] * arr[i][j];
      count++;
    }
  }

  const meanSquare = sum / count;
  return Math.sqrt(meanSquare);
}

export default rms
