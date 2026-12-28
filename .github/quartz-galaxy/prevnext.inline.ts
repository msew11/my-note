;(() => {
  const win = window as Window & { __quartzPrevNextInit?: boolean }
  if (win.__quartzPrevNextInit) return
  win.__quartzPrevNextInit = true

  interface ContentEntry {
    slug?: string
    filePath?: string
    title?: string
  }

  interface OrderedNote {
    slug: string
    title: string
    folderSegs: string[]
    folderLabel: string
    fileName: string
    isOverview: boolean
  }

  let cachedIndexPromise: Promise<Record<string, ContentEntry>> | null = null
  let lastSyncedSlug: string | null = null

  function extractSitePrefix(currentSlug: string): string {
    const cleanSlug = (currentSlug || "").replace(/^\/+|\/+$/g, "")
    let decodedPath: string
    try {
      decodedPath = decodeURIComponent(window.location.pathname)
    } catch {
      decodedPath = window.location.pathname
    }
    const normalizedPath = decodedPath.replace(/\.html$/i, "").replace(/\/+$/, "")
    if (cleanSlug && cleanSlug !== "index") {
      const suffix = `/${cleanSlug}`
      if (normalizedPath.endsWith(suffix)) {
        const prefix = normalizedPath.slice(0, normalizedPath.length - suffix.length)
        return prefix ? `${prefix}/` : "/"
      }
      const slugNoIdx = cleanSlug.replace(/\/index$/i, "")
      if (slugNoIdx && normalizedPath.endsWith(`/${slugNoIdx}`)) {
        const prefix = normalizedPath.slice(0, normalizedPath.length - slugNoIdx.length - 1)
        return prefix ? `${prefix}/` : "/"
      }
    }
    if (decodedPath.endsWith("/")) return decodedPath
    const lastSlash = decodedPath.lastIndexOf("/")
    return lastSlash >= 0 ? decodedPath.slice(0, lastSlash + 1) : "/"
  }

  function buildAbsoluteHref(currentSlug: string, targetSlug: string): string {
    const sitePrefix = extractSitePrefix(currentSlug)
    const encodedPrefix = sitePrefix
      .split("/")
      .map((seg) => (seg ? encodeURIComponent(seg) : ""))
      .join("/")
    const encodedTarget = (targetSlug || "")
      .replace(/^\/+/, "")
      .split("/")
      .filter(Boolean)
      .map((seg) => encodeURIComponent(seg))
      .join("/")
    return encodedPrefix + encodedTarget
  }

  function loadContentIndex(currentSlug: string): Promise<Record<string, ContentEntry>> {
    if (!cachedIndexPromise) {
      const globalFetch = (globalThis as Record<string, unknown>).fetchData as
        | Promise<Record<string, ContentEntry>>
        | undefined
      if (globalFetch && typeof globalFetch.then === "function") {
        cachedIndexPromise = globalFetch
      } else {
        const idxUrl = buildAbsoluteHref(currentSlug, "static/contentIndex.json")
        cachedIndexPromise = fetch(idxUrl).then((res) => {
          if (!res.ok) throw new Error(`Failed to fetch contentIndex: ${res.status}`)
          return res.json()
        })
      }
    }
    return cachedIndexPromise
  }

  function resolveScope(
    slug: string,
    entry?: ContentEntry,
  ): {
    prefix: string
    depth: number
    domainLabel: string
  } | null {
    if (!slug || slug === "index" || slug.endsWith("/index") || slug.startsWith("tags/")) {
      return null
    }
    const parts = slug.split("/")
    const fpParts = (entry?.filePath || "")
      .replace(/^content\//, "")
      .replace(/\.md$/i, "")
      .split("/")
      .filter(Boolean)

    const topSeg = (parts[0] || "").toLowerCase()

    if (topSeg === "20-knowledge" && parts.length >= 3) {
      const domainLabel = fpParts[1] || parts[1]
      return {
        prefix: `${parts[0]}/${parts[1]}/`,
        depth: 2,
        domainLabel,
      }
    }

    if (topSeg === "30-interview" && parts.length >= 3) {
      const rawDomain = fpParts[1] || parts[1]
      const domainLabel = /^\d+$/.test(rawDomain) ? "面试冲刺" : rawDomain
      return {
        prefix: `${parts[0]}/${parts[1]}/`,
        depth: 2,
        domainLabel,
      }
    }

    if (parts.length >= 2) {
      return {
        prefix: `${parts[0]}/`,
        depth: 1,
        domainLabel: fpParts[0] || parts[0],
      }
    }

    return null
  }

  function compareNatural(a: string, b: string): number {
    return a.localeCompare(b, "zh-CN", { numeric: true, sensitivity: "base" })
  }

  function buildOrderedList(
    data: Record<string, ContentEntry>,
    scopePrefix: string,
    scopeDepth: number,
  ): OrderedNote[] {
    const items: OrderedNote[] = []
    for (const [slug, entry] of Object.entries(data)) {
      if (!slug.startsWith(scopePrefix) || slug.endsWith("/index")) continue
      const cleanFp = (entry.filePath || slug).replace(/^content\//, "").replace(/\.md$/i, "")
      const fpParts = cleanFp.split("/").filter(Boolean)
      const relParts =
        fpParts.length > scopeDepth
          ? fpParts.slice(scopeDepth)
          : slug.slice(scopePrefix.length).split("/").filter(Boolean)
      if (relParts.length === 0) continue

      const fileName = relParts[relParts.length - 1]
      const folderSegs = relParts.slice(0, -1)
      const isOverview = folderSegs.length === 0 && /^00-/.test(fileName)

      items.push({
        slug,
        title: entry.title || fileName,
        folderSegs,
        folderLabel: folderSegs.join(" / "),
        fileName,
        isOverview,
      })
    }

    items.sort((a, b) => {
      if (a.isOverview !== b.isOverview) return a.isOverview ? -1 : 1
      const minLen = Math.min(a.folderSegs.length, b.folderSegs.length)
      for (let i = 0; i < minLen; i++) {
        const cmp = compareNatural(a.folderSegs[i], b.folderSegs[i])
        if (cmp !== 0) return cmp
      }
      if (a.folderSegs.length !== b.folderSegs.length) {
        return a.folderSegs.length - b.folderSegs.length
      }
      return compareNatural(a.fileName, b.fileName)
    })

    return items
  }

  function createNavCard(
    direction: "prev" | "next",
    currentSlug: string,
    note: OrderedNote,
    currentFolderLabel: string,
    overrideMeta?: string,
  ): HTMLAnchorElement {
    const a = document.createElement("a")
    a.className = `qpn-card qpn-${direction}`
    a.href = buildAbsoluteHref(currentSlug, note.slug)
    a.dataset.slug = note.slug

    const isCrossFolder =
      !overrideMeta &&
      Boolean(note.folderLabel) &&
      note.folderLabel !== currentFolderLabel

    const meta = document.createElement("span")
    meta.className = "qpn-meta"
    if (isCrossFolder) meta.classList.add("is-cross-folder")

    const dirText = direction === "prev" ? "← 上一篇" : "下一篇 →"
    const folderText = overrideMeta || note.folderLabel || (note.isOverview ? "体系总览" : "")
    if (direction === "prev") {
      meta.textContent = folderText ? `${dirText} · ${folderText}` : dirText
    } else {
      meta.textContent = folderText ? `${folderText} · ${dirText}` : dirText
    }

    const title = document.createElement("span")
    title.className = "qpn-title"
    title.textContent = note.title

    a.append(meta, title)
    return a
  }

  async function renderPrevNext(currentSlug: string) {
    const article = document.querySelector<HTMLElement>("article")
    if (!article) return

    article.querySelectorAll(".qpn-nav").forEach((el) => el.remove())

    let data: Record<string, ContentEntry>
    try {
      data = await loadContentIndex(currentSlug)
    } catch {
      return
    }

    let resolvedSlug = currentSlug
    let currentEntry = data[resolvedSlug]
    if (!currentEntry && currentSlug) {
      const lower = currentSlug.toLowerCase()
      if (data[lower]) {
        resolvedSlug = lower
        currentEntry = data[lower]
      }
    }
    if (!currentEntry) return

    const scope = resolveScope(resolvedSlug, currentEntry)
    if (!scope) return

    const ordered = buildOrderedList(data, scope.prefix, scope.depth)
    const idx = ordered.findIndex((item) => item.slug === resolvedSlug)
    if (idx === -1 || ordered.length <= 1) return

    const current = ordered[idx]
    const prevNote = idx > 0 ? ordered[idx - 1] : null
    const nextNote = idx < ordered.length - 1 ? ordered[idx + 1] : null
    const overviewNote =
      ordered[0]?.isOverview && ordered[0].slug !== resolvedSlug ? ordered[0] : null

    const nav = document.createElement("nav")
    nav.className = "qpn-nav"
    nav.setAttribute("aria-label", "同体系上下篇导航")

    if (prevNote) {
      nav.appendChild(createNavCard("prev", resolvedSlug, prevNote, current.folderLabel))
    } else {
      const spacer = document.createElement("div")
      spacer.className = "qpn-spacer"
      nav.appendChild(spacer)
    }

    if (nextNote) {
      nav.appendChild(createNavCard("next", resolvedSlug, nextNote, current.folderLabel))
    } else if (overviewNote) {
      nav.appendChild(
        createNavCard(
          "next",
          resolvedSlug,
          overviewNote,
          current.folderLabel,
          `返回 ${scope.domainLabel} 总览`,
        ),
      )
    } else {
      const spacer = document.createElement("div")
      spacer.className = "qpn-spacer"
      nav.appendChild(spacer)
    }

    article.appendChild(nav)
  }

  function syncExplorerForSlug(currentSlug: string) {
    if (!currentSlug || currentSlug === lastSyncedSlug) return
    lastSyncedSlug = currentSlug

    let attempts = 0
    const trySync = () => {
      attempts++
      const explorerContent = document.querySelector<HTMLElement>(".explorer .explorer-content")
      if (!explorerContent) return

      const links = Array.from(explorerContent.querySelectorAll<HTMLAnchorElement>("a[data-for]"))
      const activeLink =
        links.find((a) => a.dataset.for === currentSlug) ||
        explorerContent.querySelector<HTMLAnchorElement>("a.active")

      if (!activeLink) {
        if (attempts < 12) {
          window.setTimeout(trySync, 45)
        }
        return
      }

      const openedPaths: string[] = []
      let cursor: HTMLElement | null = activeLink.parentElement
      while (cursor && cursor !== explorerContent) {
        if (cursor.classList.contains("folder-outer")) {
          if (!cursor.classList.contains("open")) {
            cursor.classList.add("open")
          }
          const folderContainer = cursor.previousElementSibling as HTMLElement | null
          const fp = folderContainer?.dataset.folderpath
          if (fp) openedPaths.push(fp)
        }
        cursor = cursor.parentElement
      }

      if (openedPaths.length > 0) {
        try {
          const raw = localStorage.getItem("fileTree")
          if (raw) {
            const parsed = JSON.parse(raw) as Array<{ path: string; collapsed: boolean }>
            let dirty = false
            for (const entry of parsed) {
              if (openedPaths.includes(entry.path) && entry.collapsed) {
                entry.collapsed = false
                dirty = true
              }
            }
            if (dirty) {
              localStorage.setItem("fileTree", JSON.stringify(parsed))
            }
          }
        } catch {
          // ignore storage errors
        }
      }

      const cRect = explorerContent.getBoundingClientRect()
      const aRect = activeLink.getBoundingClientRect()
      if (aRect.top < cRect.top + 8 || aRect.bottom > cRect.bottom - 8) {
        const targetTop =
          explorerContent.scrollTop + (aRect.top - cRect.top) - cRect.height / 2 + aRect.height / 2
        explorerContent.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" })
      }
    }

    window.setTimeout(trySync, 40)
  }

  function updateSidebarToggleTooltips() {
    const isReaderMode = document.documentElement.getAttribute("reader-mode") === "on"
    const label = isReaderMode
      ? "当前：阅读模式已开启（隐藏侧边栏，鼠标移至两侧浮现，点击关闭）"
      : "当前：阅读模式已关闭（显示侧边栏，点击开启阅读模式）"
    document.querySelectorAll<HTMLButtonElement>("button.readermode").forEach((btn) => {
      btn.title = label
      btn.setAttribute("aria-label", label)
      btn.setAttribute("aria-pressed", isReaderMode ? "true" : "false")
    })
  }

  document.addEventListener("readermodechange", (ev: Event) => {
    const mode = (ev as CustomEvent<{ mode?: "on" | "off" }>).detail?.mode
    updateSidebarToggleTooltips()
    // When enabling reader mode ("on"), immediately hide left sidebar until mouse leaves
    if (mode === "on") {
      document.documentElement.dataset.autohideFresh = "1"
      document.querySelectorAll<HTMLButtonElement>("button.readermode").forEach((b) => b.blur())
      const leftSidebar = document.querySelector<HTMLElement>(".sidebar.left")
      if (leftSidebar) {
        const clearFresh = () => {
          delete document.documentElement.dataset.autohideFresh
        }
        leftSidebar.addEventListener("mouseleave", clearFresh, { once: true })
      }
    } else {
      delete document.documentElement.dataset.autohideFresh
    }
  })

  window.addEventListener("keydown", (e: KeyboardEvent) => {
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return

    const active = document.activeElement as HTMLElement | null
    if (
      active &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.tagName === "SELECT" ||
        active.isContentEditable)
    ) {
      return
    }
    if (document.querySelector(".qlb-overlay.is-open, .search-container.active")) return

    const selector = e.key === "ArrowLeft" ? ".qpn-nav a.qpn-prev" : ".qpn-nav a.qpn-next"
    const link = document.querySelector<HTMLAnchorElement>(selector)
    if (link) {
      e.preventDefault()
      link.click()
    }
  })

  document.addEventListener("nav", (ev: Event) => {
    const detailUrl = (ev as CustomEvent<{ url?: string }>).detail?.url
    const slug = detailUrl || document.body.dataset.slug || ""
    updateSidebarToggleTooltips()
    void renderPrevNext(slug)
    syncExplorerForSlug(slug)
  })
})()
