// Run from the repository root with FFmpeg installed when replacing the MP3:
// node .github/layout/simran-levels.mjs
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'

const boundaries = [65, 180, 370, 750, 1550, 3600]
const levels = []
for (let band = 0; band < 5; band++) {
  const pcm = execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-v', 'error', '-i', 'assets/waheguru-simran.mp3', '-vn', '-ac', '1',
    '-af', 'aresample=8000,highpass=f='+boundaries[band]+',lowpass=f='+boundaries[band+1],
    '-f', 's16le', '-'
  ], {maxBuffer: 100_000_000})
  // Measure RMS in 100 ms windows. The file is mono, 8000 samples/sec.
  const db = []
  for (let start = 0; start < pcm.length; start += 1600) {
    let energy = 0
    for (let i = start; i < Math.min(start+1600, pcm.length); i += 2)
      energy += (pcm.readInt16LE(i)/32768) ** 2
    db.push(10*Math.log10(energy/800 + 1e-12))
  }
  const sorted = [...db].sort((a,b)=>a-b)
  const high = sorted[Math.floor(db.length*.98)]
  const low = Math.min(high-16, sorted[Math.floor(db.length*.03)])
  console.log(boundaries[band], boundaries[band+1], 'Hz', low.toFixed(1), high.toFixed(1), 'dB')
  // A slower release softens sharp changes without hiding the start of a phrase.
  let level = 0
  db.forEach((value,i)=>{
    const target = Math.min(1,Math.max(0,(value-low)/(high-low)))
    level += (target-level)*(target>level ? .58 : .27)
    levels[5*i+band] = Math.round(255*level)
  })
}
writeFileSync('assets/simran-levels.bin', Buffer.from(levels))
