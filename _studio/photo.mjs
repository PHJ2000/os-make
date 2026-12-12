import { dimensions } from './model.mjs'
export async function shrink(file) {
  if (file.size > 10 * 1024 * 1024) throw Error('사진은 최대 10 MB까지 가능합니다.')
  const [type, width, height] = dimensions(new Uint8Array(await file.arrayBuffer()))
  if (!width || !height || width * height > 25000000 || Math.max(width, height) > 18000)
    throw Error('가로·세로 18,000px 이내, 2,500만 화소 이하의 사진을 선택하세요.')
  const url = URL.createObjectURL(new Blob([file], { type: 'image/' + type }))
  const img = new Image()
  try {
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    let scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight))
    for (let i = 0; i < 5; i++) {
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
      const ctx = canvas.getContext('2d', { alpha: false })
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const photo = canvas.toDataURL('image/jpeg', 0.86)
      if (photo.startsWith('data:image/jpeg;base64,') && photo.length < 870000) return photo
      scale *= 0.76
    }
    throw Error('사진을 충분히 작게 만들 수 없습니다.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
