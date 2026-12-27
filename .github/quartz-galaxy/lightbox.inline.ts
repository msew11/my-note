;(() => {
  const win = window as Window & { __quartzLightboxInit?: boolean }
  if (win.__quartzLightboxInit) return
  win.__quartzLightboxInit = true

  const MIN_SCALE = 0.5
  const MAX_SCALE = 3.0

  let overlay: HTMLDivElement | null = null
  let stage: HTMLDivElement | null = null
  let card: HTMLDivElement | null = null
  let imgEl: HTMLImageElement | null = null
  let zoomLabel: HTMLSpanElement | null = null

  let isOpen = false
  let scale = 1
  let tx = 0
  let ty = 0
  let isDragging = false
  let hasDragged = false
  let startX = 0
  let startY = 0
  let originTx = 0
  let originTy = 0
  let activeBlobUrl: string | null = null
  let previousOverflow = ""

  function clampScale(next: number): number {
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(next * 100) / 100))
  }

  function applyTransform() {
    if (card) {
      card.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`
    }
    if (zoomLabel) {
      zoomLabel.textContent = `${Math.round(scale * 100)}%`
    }
  }

  function resetTransform() {
    scale = 1
    tx = 0
    ty = 0
    applyTransform()
  }

  function revokeActiveBlob() {
    if (activeBlobUrl) {
      URL.revokeObjectURL(activeBlobUrl)
      activeBlobUrl = null
    }
  }

  function closeLightbox() {
    if (!isOpen) return
    isOpen = false
    isDragging = false
    hasDragged = false
    if (overlay) {
      overlay.classList.remove("is-open")
      overlay.setAttribute("aria-hidden", "true")
    }
    if (card) {
      card.classList.remove("is-dragging")
    }
    document.body.style.overflow = previousOverflow
    revokeActiveBlob()
  }

  function ensureOverlay() {
    if (overlay && overlay.isConnected) return

    overlay = document.createElement("div")
    overlay.className = "qlb-overlay"
    overlay.setAttribute("role", "dialog")
    overlay.setAttribute("aria-modal", "true")
    overlay.setAttribute("aria-label", "图片灯箱预览")
    overlay.setAttribute("aria-hidden", "true")

    const toolbar = document.createElement("div")
    toolbar.className = "qlb-toolbar"

    const btnOut = document.createElement("button")
    btnOut.type = "button"
    btnOut.className = "qlb-btn"
    btnOut.textContent = "−"
    btnOut.title = "缩小"
    btnOut.setAttribute("aria-label", "缩小")

    zoomLabel = document.createElement("span")
    zoomLabel.className = "qlb-zoom-label"
    zoomLabel.textContent = "100%"

    const btnIn = document.createElement("button")
    btnIn.type = "button"
    btnIn.className = "qlb-btn"
    btnIn.textContent = "+"
    btnIn.title = "放大"
    btnIn.setAttribute("aria-label", "放大")

    const btnReset = document.createElement("button")
    btnReset.type = "button"
    btnReset.className = "qlb-btn qlb-btn-text"
    btnReset.textContent = "复位"
    btnReset.title = "重置缩放与位置"

    const btnClose = document.createElement("button")
    btnClose.type = "button"
    btnClose.className = "qlb-btn qlb-btn-close"
    btnClose.textContent = "✕"
    btnClose.title = "关闭 (ESC)"
    btnClose.setAttribute("aria-label", "关闭灯箱")

    toolbar.append(btnOut, zoomLabel, btnIn, btnReset, btnClose)

    stage = document.createElement("div")
    stage.className = "qlb-stage"

    card = document.createElement("div")
    card.className = "qlb-card"

    imgEl = document.createElement("img")
    imgEl.className = "qlb-img"
    imgEl.draggable = false
    imgEl.alt = ""

    card.appendChild(imgEl)
    stage.appendChild(card)

    const hint = document.createElement("div")
    hint.className = "qlb-hint"
    hint.textContent = "滚轮缩放 (50%–300%) · 拖拽平移 · 双击复位 · 点击遮罩或按 ESC 关闭"

    overlay.append(toolbar, stage, hint)
    document.body.appendChild(overlay)

    btnOut.addEventListener("click", (e) => {
      e.stopPropagation()
      scale = clampScale(scale / 1.25)
      applyTransform()
    })

    btnIn.addEventListener("click", (e) => {
      e.stopPropagation()
      scale = clampScale(scale * 1.25)
      applyTransform()
    })

    btnReset.addEventListener("click", (e) => {
      e.stopPropagation()
      resetTransform()
    })

    btnClose.addEventListener("click", (e) => {
      e.stopPropagation()
      closeLightbox()
    })

    overlay.addEventListener(
      "wheel",
      (e: WheelEvent) => {
        if (!isOpen) return
        e.preventDefault()
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12
        scale = clampScale(scale * factor)
        applyTransform()
      },
      { passive: false },
    )

    card.addEventListener("mousedown", (e: MouseEvent) => {
      if (!isOpen || e.button !== 0) return
      e.preventDefault()
      isDragging = true
      hasDragged = false
      startX = e.clientX
      startY = e.clientY
      originTx = tx
      originTy = ty
      card?.classList.add("is-dragging")
    })

    card.addEventListener("dblclick", (e: MouseEvent) => {
      if (!isOpen) return
      e.preventDefault()
      e.stopPropagation()
      resetTransform()
    })

    overlay.addEventListener("click", (e: MouseEvent) => {
      if (!isOpen) return
      if (hasDragged) {
        hasDragged = false
        return
      }
      if (e.target === overlay || e.target === stage) {
        closeLightbox()
      }
    })
  }

  function openLightbox(src: string, altText: string, isBlob = false) {
    ensureOverlay()
    if (!overlay || !imgEl) return
    revokeActiveBlob()
    if (isBlob) {
      activeBlobUrl = src
    }
    imgEl.src = src
    imgEl.alt = altText || "图片预览"
    resetTransform()
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    isOpen = true
    overlay.setAttribute("aria-hidden", "false")
    requestAnimationFrame(() => {
      overlay?.classList.add("is-open")
    })
  }

  window.addEventListener("mousemove", (e: MouseEvent) => {
    if (!isDragging || !isOpen) return
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      hasDragged = true
    }
    tx = originTx + dx
    ty = originTy + dy
    applyTransform()
  })

  window.addEventListener("mouseup", () => {
    if (!isDragging) return
    isDragging = false
    card?.classList.remove("is-dragging")
  })

  window.addEventListener("keydown", (e: KeyboardEvent) => {
    if (!isOpen) return
    if (e.key === "Escape") {
      e.preventDefault()
      closeLightbox()
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault()
      scale = clampScale(scale * 1.2)
      applyTransform()
    } else if (e.key === "-") {
      e.preventDefault()
      scale = clampScale(scale / 1.2)
      applyTransform()
    } else if (e.key === "0") {
      e.preventDefault()
      resetTransform()
    }
  })

  function isZoomableInlineSvg(svg: SVGSVGElement): boolean {
    if (svg.classList.contains("external-icon") || svg.classList.contains("callout-icon")) {
      return false
    }
    if (svg.getAttribute("aria-hidden") === "true") return false
    if (svg.closest("button, a, .callout-icon, .clipboard-button, .qlb-overlay")) return false
    const rect = svg.getBoundingClientRect()
    return rect.width >= 80 && rect.height >= 40
  }

  document.addEventListener("nav", () => {
    closeLightbox()

    const articleImgs = document.querySelectorAll<HTMLImageElement>("article img")
    articleImgs.forEach((img) => {
      if (img.dataset.qlbBound === "1") return
      img.dataset.qlbBound = "1"
      const onClick = (e: MouseEvent) => {
        if (img.closest("a")) return
        e.preventDefault()
        const src = img.currentSrc || img.src
        if (!src) return
        openLightbox(src, img.alt || "")
      }
      img.addEventListener("click", onClick)
      window.addCleanup(() => {
        img.removeEventListener("click", onClick)
        delete img.dataset.qlbBound
      })
    })

    const articleSvgs = document.querySelectorAll<SVGSVGElement>("article svg")
    articleSvgs.forEach((svg) => {
      if (svg.dataset.qlbBound === "1" || !isZoomableInlineSvg(svg)) return
      svg.dataset.qlbBound = "1"
      svg.style.cursor = "zoom-in"
      const onClick = (e: MouseEvent) => {
        e.preventDefault()
        const cloned = svg.cloneNode(true) as SVGSVGElement
        if (!cloned.getAttribute("xmlns")) {
          cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg")
        }
        const serialized = new XMLSerializer().serializeToString(cloned)
        const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" })
        const url = URL.createObjectURL(blob)
        openLightbox(url, svg.getAttribute("aria-label") || "矢量图预览", true)
      }
      svg.addEventListener("click", onClick)
      window.addCleanup(() => {
        svg.removeEventListener("click", onClick)
        delete svg.dataset.qlbBound
      })
    })
  })
})()
