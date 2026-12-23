// เปิดหน้าต่างแชร์ของมือถือ (เลือก LINE ได้) ถ้าเครื่องไม่รองรับจะดาวน์โหลดไฟล์แทน
export async function shareOrDownload (file) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled'
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  return 'downloaded'
}
