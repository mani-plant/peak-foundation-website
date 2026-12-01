;(function () {
  'use strict'
  const mounts = document.querySelectorAll('[data-gallery]')
  if (!mounts.length) return

  let lightboxEl = null
  let lightboxImg = null
  let lightboxItems = []
  let lightboxIndex = 0
  let lightboxOpen = false

  function ensureLightbox () {
    if (lightboxEl) return lightboxEl
    lightboxEl = document.createElement('div')
    lightboxEl.className = 'gallery-lightbox'
    lightboxEl.hidden = true
    lightboxEl.setAttribute('role', 'dialog')
    lightboxEl.setAttribute('aria-modal', 'true')
    lightboxEl.setAttribute('aria-label', 'Enlarged photo')
    lightboxEl.innerHTML =
      '<button type="button" class="gallery-lightbox-backdrop" aria-label="Close"></button>' +
      '<button type="button" class="gallery-lightbox-close" aria-label="Close photo">×</button>' +
      '<button type="button" class="gallery-lightbox-nav gallery-lightbox-prev" aria-label="Previous photo">‹</button>' +
      '<figure class="gallery-lightbox-stage">' +
      '<img class="gallery-lightbox-img" alt="">' +
      '<figcaption class="gallery-lightbox-caption"></figcaption>' +
      '</figure>' +
      '<button type="button" class="gallery-lightbox-nav gallery-lightbox-next" aria-label="Next photo">›</button>'
    document.body.appendChild(lightboxEl)
    lightboxImg = lightboxEl.querySelector('.gallery-lightbox-img')
    const caption = lightboxEl.querySelector('.gallery-lightbox-caption')
    const close = () => closeLightbox()
    lightboxEl.querySelector('.gallery-lightbox-backdrop').addEventListener('click', close)
    lightboxEl.querySelector('.gallery-lightbox-close').addEventListener('click', close)
    lightboxEl.querySelector('.gallery-lightbox-prev').addEventListener('click', () => stepLightbox(-1))
    lightboxEl.querySelector('.gallery-lightbox-next').addEventListener('click', () => stepLightbox(1))
    document.addEventListener('keydown', onLightboxKey)
    return lightboxEl
  }

  function showLightboxImage () {
    const item = lightboxItems[lightboxIndex]
    if (!item) return
    const caption = lightboxEl.querySelector('.gallery-lightbox-caption')
    lightboxImg.src = item.src
    lightboxImg.alt = item.alt || item.caption || ''
    if (item.caption) {
      caption.textContent = item.caption
      caption.hidden = false
    } else {
      caption.textContent = ''
      caption.hidden = true
    }
    const prev = lightboxEl.querySelector('.gallery-lightbox-prev')
    const next = lightboxEl.querySelector('.gallery-lightbox-next')
    prev.hidden = lightboxItems.length < 2
    next.hidden = lightboxItems.length < 2
  }

  function openLightbox (items, index) {
    if (!items.length) return
    ensureLightbox()
    lightboxItems = items
    lightboxIndex = index
    lightboxOpen = true
    lightboxEl.hidden = false
    document.body.classList.add('gallery-lightbox-open')
    showLightboxImage()
    lightboxEl.querySelector('.gallery-lightbox-close').focus()
  }

  function closeLightbox () {
    if (!lightboxOpen) return
    lightboxOpen = false
    lightboxEl.hidden = true
    lightboxImg.removeAttribute('src')
    document.body.classList.remove('gallery-lightbox-open')
  }

  function stepLightbox (dir) {
    if (!lightboxItems.length) return
    lightboxIndex = (lightboxIndex + dir + lightboxItems.length) % lightboxItems.length
    showLightboxImage()
  }

  function onLightboxKey (e) {
    if (!lightboxOpen) return
    if (e.key === 'Escape') closeLightbox()
    else if (e.key === 'ArrowLeft') stepLightbox(-1)
    else if (e.key === 'ArrowRight') stepLightbox(1)
  }

  function bindLightbox (mount, items) {
    const tiles = mount.querySelectorAll('.gallery-item')
    tiles.forEach((el, index) => {
      el.classList.add('gallery-item--lightbox')
      el.setAttribute('role', 'button')
      el.tabIndex = 0
      el.addEventListener('click', () => openLightbox(items, index))
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          openLightbox(items, index)
        }
      })
    })
  }

  fetch('assets/data/gallery.json')
    .then((r) => {
      if (!r.ok) throw new Error('gallery.json')
      return r.json()
    })
    .then((data) => {
      mounts.forEach((mount) => {
        const limit = mount.dataset.galleryLimit
          ? parseInt(mount.dataset.galleryLimit, 10)
          : data.length
        const asLinks = mount.dataset.galleryLink === 'true'
        const useLightbox = mount.hasAttribute('data-gallery-lightbox')
        const slice = data.slice(0, limit)
        const lightboxData = []

        slice.forEach((item) => {
          const el = document.createElement(asLinks ? 'a' : 'div')
          el.className = 'gallery-item' + (item.tall ? ' g-tall' : '')
          if (asLinks) {
            el.href = 'memory-book.html'
          }
          if (item.caption) el.dataset.caption = item.caption
          const img = document.createElement('img')
          img.src = item.src
          img.alt = item.alt || item.caption || ''
          img.loading = 'lazy'
          img.decoding = 'async'
          el.appendChild(img)
          mount.appendChild(el)
          if (useLightbox) {
            lightboxData.push({
              src: item.src,
              alt: item.alt || item.caption || '',
              caption: item.caption || ''
            })
          }
        })

        if (useLightbox) bindLightbox(mount, lightboxData)
      })
    })
    .catch(() => {
      mounts.forEach((mount) => {
        mount.innerHTML = '<p class="lead" style="grid-column:1/-1;text-align:center">Could not load photos. Refresh the page.</p>'
      })
    })
})()