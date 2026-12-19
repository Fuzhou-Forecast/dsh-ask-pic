window.__ModuleLoader__.load({
  id: 'dsh-ask-pic',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useMemo, useRef, useState, useSyncExternalStore } = React

    const SLOT = 'conversation.composer'
    const NS = 'dsh-ask-pic'
    const MAX_IMAGES = 8
    const IMAGE_MEDIA_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])

    const zh = {
      title: '回答附图',
      subtitle: '点击添加，或直接粘贴截图；图片会随本次回答发给模型',
      subtitleBatch: '本组共 {count} 题，图片随整组回答一起发送',
      subtitleSending: '正在发送图片…',
      subtitleSent: '图片已发送',
      add: '添加图片',
      remove: '移除图片',
      removeAria: '移除图片 {name}',
      previewAria: '查看图片 {name}',
      previewFallbackName: '已选图片',
      previewTitle: '查看大图',
      previewClose: '关闭预览',
      previewDialog: '图片预览',
      retry: '重试',
      retryAria: '重新上传图片 {name}',
      'upload.percent': '{percent}%',
      'upload.uploading': '上传中',
      'upload.failed': '上传失败',
      'status.uploading': '正在上传 {count} 张图片',
      'status.ready': '已上传 {count} 张图片',
      'status.failed': '{count} 张图片上传失败',
      'error.unsupported': '只支持 PNG、JPEG、WebP、GIF 图片',
      'error.limit': '一次最多添加 {max} 张图片',
      'error.waitUploads': '还有图片正在上传，请稍候再提交',
      'error.hasFailed': '有图片上传失败，请移除后重试',
      'error.busy': '图片正在发送，请稍候',
      'error.sendFailed': '图片发送失败：{message}',
      'error.noSession': '找不到当前会话，无法发送图片',
      'steer.text': '随本次回答提交的图片（共 {count} 张），请结合本次回答一起理解。',
    }

    const en = {
      title: 'Images for your answer',
      subtitle: 'Click Add or paste a screenshot. Images are sent to the model with this answer.',
      subtitleBatch: 'This batch has {count} questions; images are sent with the whole answer batch',
      subtitleSending: 'Sending images with your answer…',
      subtitleSent: 'Images sent',
      add: 'Add images',
      remove: 'Remove image',
      removeAria: 'Remove image {name}',
      previewAria: 'View image {name}',
      previewFallbackName: 'selected image',
      previewTitle: 'View full image',
      previewClose: 'Close preview',
      previewDialog: 'Image preview',
      retry: 'Retry',
      retryAria: 'Retry uploading image {name}',
      'upload.percent': '{percent}%',
      'upload.uploading': 'Uploading',
      'upload.failed': 'Upload failed',
      'status.uploading': 'Uploading {count} image(s)',
      'status.ready': '{count} image(s) uploaded',
      'status.failed': '{count} image upload(s) failed',
      'error.unsupported': 'Only PNG, JPEG, WebP, and GIF images are supported',
      'error.limit': 'You can attach up to {max} images at a time',
      'error.waitUploads': 'Some images are still uploading. Please wait and submit again.',
      'error.hasFailed': 'Some images failed to upload. Remove them and try again.',
      'error.busy': 'Images are already being sent. Please wait.',
      'error.sendFailed': 'Could not send the images: {message}',
      'error.noSession': 'The current session could not be found; images cannot be sent',
      'steer.text': 'Images submitted with this answer ({count} in total). Please read them together with this answer.',
    }

    const CSS = `
.dsh-qi-wrap{display:contents}
.dsh-qi-frame{display:flex;justify-content:center;padding:0 calc(var(--dsh-composer-side-clearance, 16px) + 16px) 10px;box-sizing:border-box}
.dsh-qi-dock{width:100%;max-width:var(--dsh-chat-content-width, 760px);box-sizing:border-box;padding:9px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg);background:var(--dsw-specific-input-major,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;display:flex;flex-direction:column;gap:8px;transition:border-color .12s ease,box-shadow .12s ease}
.dsh-qi-dock.dsh-qi-dragging{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px var(--dsw-alias-bg-layer-2)}
.dsh-qi-dock,.dsh-qi-dock *{box-sizing:border-box}
.dsh-qi-row{display:flex;align-items:center;gap:8px;min-width:0}
.dsh-qi-badge{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:26px;height:26px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-qi-copy{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;flex:1;min-width:0}
.dsh-qi-title{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);white-space:nowrap}
.dsh-qi-sub{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsh-qi-add{display:inline-flex;align-items:center;gap:5px;flex-shrink:0;height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:16px;cursor:pointer}
.dsh-qi-add:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.dsh-qi-add:focus-visible,.dsh-qi-remove:focus-visible,.dsh-qi-thumb:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-qi-add:disabled{opacity:.55;cursor:default}
.dsh-qi-strip{display:flex;flex-wrap:wrap;gap:8px}
.dsh-qi-item{position:relative;display:inline-flex;flex-shrink:0}
.dsh-qi-thumb{display:block;appearance:none;position:relative;width:58px;height:58px;margin:0;padding:0;border-radius:var(--dsw-radius-md);overflow:hidden;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:inherit;font:inherit;flex-shrink:0;cursor:pointer}
.dsh-qi-thumb:hover{border-color:var(--dsw-alias-border-l2)}
.dsh-qi-thumb.dsh-qi-error-border{border-color:var(--dsw-alias-state-error-primary)}
.dsh-qi-thumb img{width:100%;height:100%;object-fit:contain;display:block}
.dsh-qi-status{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:2px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:12px;text-align:center;overflow:hidden}
.dsh-qi-status.dsh-qi-error-text{color:var(--dsw-alias-state-error-primary)}
.dsh-qi-remove{position:absolute;top:2px;right:2px;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:50%;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);cursor:pointer}
.dsh-qi-remove:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.dsh-qi-remove:disabled{opacity:.55;cursor:default}
.dsh-qi-error{font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}
.dsh-qi-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.dsh-qi-lightbox{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 80%,transparent);backdrop-filter:blur(2px)}
.dsh-qi-lightbox-panel{display:flex;flex-direction:column;gap:10px;max-width:min(92vw,1100px);max-height:88vh;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-overlay);box-shadow:var(--dsw-elevation-panel)}
.dsh-qi-lightbox-img{display:block;max-width:100%;max-height:calc(88vh - 76px);object-fit:contain;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2)}
.dsh-qi-lightbox-bar{display:flex;align-items:center;gap:12px;min-width:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dsh-qi-lightbox-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:560px){.dsh-qi-row{flex-wrap:wrap}.dsh-qi-add{margin-left:34px}}
@media (prefers-reduced-motion:reduce){.dsh-qi-dock{transition:none}}
`

    function errorText(error, fallback) {
      if (error instanceof Error && error.message !== '') return error.message
      if (typeof error === 'string' && error !== '') return error
      return fallback
    }

    function imageMediaType(file) {
      const type = typeof file.type === 'string' ? file.type.toLowerCase() : ''
      if (IMAGE_MEDIA_TYPES.has(type)) return type
      if (type === 'image/jpg') return 'image/jpeg'
      const match = /\.([^.]+)$/.exec(typeof file.name === 'string' ? file.name : '')
      if (match === null) return undefined
      switch (match[1].toLowerCase()) {
        case 'png': return 'image/png'
        case 'jpg':
        case 'jpeg': return 'image/jpeg'
        case 'webp': return 'image/webp'
        case 'gif': return 'image/gif'
        default: return undefined
      }
    }

    function isLiveQuestion(pending) {
      return pending !== null
        && typeof pending === 'object'
        && pending.kind === 'question'
        && pending.review === undefined
        && Array.isArray(pending.questions)
        && pending.questions.length > 0
        && typeof pending.key === 'string'
        && typeof pending.answer === 'function'
    }

    function IconPicture({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, focusable: 'false', style: { display: 'block' },
      },
      h('rect', { x: 3.25, y: 4.75, width: 17.5, height: 14.5, rx: 3, stroke: 'currentColor', strokeWidth: 1.6 }),
      h('circle', { cx: 8.35, cy: 9.6, r: 1.55, fill: 'currentColor' }),
      h('path', { d: 'M4.6 17.2 9.4 12.5l3 2.65 3.05-2.85 3.95 4.2', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function IconPlus() {
      return h('svg', { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: 'false', style: { display: 'block' } },
        h('path', { d: 'M8 3.2v9.6M3.2 8h9.6', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))
    }

    function IconClose() {
      return h('svg', { width: 10, height: 10, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true, focusable: 'false', style: { display: 'block' } },
        h('path', { d: 'm3 3 6 6M9 3 3 9', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))
    }

    function apply(ctx) {
      const tImg = ctx.locale.bind(NS)

      ctx.effect(() => {
        const offZh = ctx.locale.register(NS, 'zh', zh)
        const offEn = ctx.locale.register(NS, 'en', en)
        return () => {
          if (typeof offZh === 'function') offZh()
          if (typeof offEn === 'function') offEn()
        }
      }, 'dsh-ask-pic: dictionaries')

      /** One mutable, observable record per PendingQuestion.key. */
      const records = new Map()
      const cleanupTimers = new Set()

      function recordFor(key, sessionId) {
        let rec = records.get(key)
        if (rec === undefined) {
          rec = { key, sessionId, items: [], listeners: new Set(), rev: 0, sending: false, sent: false, error: '' }
          records.set(key, rec)
        }
        rec.sessionId = sessionId
        return rec
      }

      function touch(rec) {
        rec.rev += 1
        for (const listener of [...rec.listeners]) {
          try {
            listener()
          } catch (error) {
            console.error('[dsh-ask-pic] listener failed:', error)
          }
        }
      }

      function startUpload(rec, item) {
        const controller = new AbortController()
        item.controller = controller
        item.uploadPromise = (async () => {
          try {
            const result = await ctx.fileUpload.uploadImage(
              rec.sessionId,
              item.file,
              item.mediaType,
              item.name || undefined,
              controller.signal,
              (progress) => {
                if (item.removed) return
                const pct = progress.total !== undefined && progress.total > 0
                  ? Math.round(Math.min(1, progress.loaded / progress.total) * 100)
                  : null
                if (item.progress !== pct) {
                  item.progress = pct
                  touch(rec)
                }
              },
            )
            if (item.removed) return
            if (result === null || typeof result !== 'object' || result.ok !== true) {
              item.status = 'error'
              item.error = result?.error?.message || tImg('upload.failed')
              touch(rec)
              return
            }
            item.receiptId = result.value.receiptId
            item.image = result.value.image
            item.status = 'ready'
            item.progress = 100
            touch(rec)
          } catch (error) {
            if (item.removed || controller.signal.aborted) return
            item.status = 'error'
            item.error = errorText(error, tImg('upload.failed'))
            touch(rec)
          } finally {
            if (item.controller === controller) item.controller = undefined
          }
        })()
      }

      function addFiles(rec, fileList) {
        if (rec.sending || rec.sent) return
        const files = Array.from(fileList ?? [])
        if (files.length === 0) return
        rec.error = ''
        let unsupported = 0
        for (const file of files) {
          if (rec.items.length >= MAX_IMAGES) {
            rec.error = tImg('error.limit', { max: String(MAX_IMAGES) })
            break
          }
          const mediaType = imageMediaType(file)
          if (mediaType === undefined) {
            unsupported += 1
            continue
          }
          const item = {
            id: `qi-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`,
            file,
            name: typeof file.name === 'string' ? file.name : '',
            mediaType,
            previewUrl: URL.createObjectURL(file),
            status: 'uploading',
            progress: null,
            receiptId: undefined,
            image: undefined,
            error: '',
          }
          rec.items.push(item)
          startUpload(rec, item)
        }
        if (unsupported > 0 && rec.error === '') rec.error = tImg('error.unsupported')
        touch(rec)
      }

      function removeItem(rec, id) {
        if (rec.sending || rec.sent) return
        const item = rec.items.find(candidate => candidate.id === id)
        if (item === undefined) return
        item.removed = true
        item.controller?.abort()
        URL.revokeObjectURL(item.previewUrl)
        rec.items = rec.items.filter(candidate => candidate !== item)
        rec.error = ''
        touch(rec)
      }

      function retryItem(rec, item) {
        if (rec.sending || rec.sent || item.status !== 'error') return
        item.status = 'uploading'
        item.progress = null
        item.error = ''
        item.receiptId = undefined
        item.image = undefined
        startUpload(rec, item)
        touch(rec)
      }

      async function sendImagesBeforeAnswer(rec, pending, sessionId) {
        if (rec.sent || rec.items.length === 0) return
        if (rec.sending) throw new Error(tImg('error.busy'))
        rec.sending = true
        rec.error = ''
        touch(rec)
        try {
          const uploads = rec.items.map(item => item.uploadPromise).filter(Boolean)
          if (uploads.length > 0) await Promise.allSettled(uploads)
          const items = rec.items.slice()
          if (items.length === 0) return
          if (items.some(item => item.status === 'uploading')) throw new Error(tImg('error.waitUploads'))
          if (items.some(item => item.status === 'error')) throw new Error(tImg('error.hasFailed'))
          const ready = items.filter(item => item.status === 'ready' && typeof item.receiptId === 'string')
          if (ready.length === 0) throw new Error(tImg('error.hasFailed'))
          const binding = ctx.sessions.binding(sessionId)
          const session = binding?.session
          if (session === undefined) throw new Error(tImg('error.noSession'))
          const content = ready.map(item => ({ type: 'file', receiptId: item.receiptId }))
          content.push({ type: 'text', text: tImg('steer.text', { count: String(ready.length) }) })
          let result
          try {
            result = await session.prompt(content, 'steer')
          } catch (error) {
            throw new Error(tImg('error.sendFailed', { message: errorText(error, 'unknown error') }))
          }
          if (result === null || typeof result !== 'object' || result.ok !== true) {
            throw new Error(tImg('error.sendFailed', { message: result?.error?.message ?? 'unknown error' }))
          }
          rec.sent = true
        } finally {
          rec.sending = false
          touch(rec)
        }
      }

      function scheduleCleanup(rec) {
        const timer = setTimeout(() => {
          cleanupTimers.delete(timer)
          for (const item of rec.items) {
            item.removed = true
            item.controller?.abort()
            URL.revokeObjectURL(item.previewUrl)
          }
          rec.items = []
          rec.sent = false
          rec.sending = false
          rec.error = ''
          touch(rec)
        }, 30_000)
        cleanupTimers.add(timer)
      }

      async function answerWithImages(rec, pending, sessionId, value) {
        if (!rec.sent && rec.items.length > 0) await sendImagesBeforeAnswer(rec, pending, sessionId)
        const result = await pending.answer(value)
        scheduleCleanup(rec)
        return result
      }

      function QuestionImagesComposer(props) {
        const pending = props.matched
        const sessionId = props.sessionId
        const rec = recordFor(pending.key, sessionId)
        const subscribe = useMemo(() => (listener) => {
          rec.listeners.add(listener)
          return () => { rec.listeners.delete(listener) }
        }, [rec])
        const getSnapshot = useMemo(() => () => rec.rev, [rec])
        useSyncExternalStore(subscribe, getSnapshot)
        const [dragging, setDragging] = useState(false)
        const [previewId, setPreviewId] = useState(null)
        const inputRef = useRef(null)
        const DocumentPortal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null

        const facade = useMemo(() => new Proxy(pending, {
          get(target, property) {
            if (property === 'answer') {
              return (value) => answerWithImages(rec, target, sessionId, value)
            }
            const value = Reflect.get(target, property, target)
            return typeof value === 'function' ? value.bind(target) : value
          },
        }), [pending, rec, sessionId])

        const baseEntry = findBaseEntry()
        if (baseEntry === undefined) return null
        const Base = baseEntry.component
        const busy = rec.sending || rec.sent
        const openPicker = () => {
          if (!busy) inputRef.current?.click()
        }

        const pickFiles = (event) => {
          addFiles(rec, event.target.files)
          event.target.value = ''
        }

        const handlePaste = (event) => {
          if (rec.sending || rec.sent) return
          const clipboard = event.clipboardData
          if (clipboard === null || clipboard === undefined) return
          const files = []
          if (clipboard.files !== undefined && clipboard.files !== null) {
            for (const file of clipboard.files) files.push(file)
          }
          if (files.length === 0 && clipboard.items !== undefined && clipboard.items !== null) {
            for (const item of clipboard.items) {
              if (item.kind !== 'file') continue
              const file = item.getAsFile()
              if (file !== null) files.push(file)
            }
          }
          if (files.length === 0) return
          event.preventDefault()
          event.stopPropagation()
          addFiles(rec, files)
        }

        const handleDragOver = (event) => {
          const types = event.dataTransfer?.types
          if (types === undefined || types === null || !Array.from(types).includes('Files')) return
          event.preventDefault()
          if (event.dataTransfer !== null && event.dataTransfer !== undefined) event.dataTransfer.dropEffect = 'copy'
          if (!busy && !dragging) setDragging(true)
        }

        const handleDragLeave = (event) => {
          const related = event.relatedTarget
          if (related !== null && related !== undefined && typeof related === 'object'
            && event.currentTarget.contains(related)) return
          setDragging(false)
        }

        const handleDrop = (event) => {
          const dataTransfer = event.dataTransfer
          if (dataTransfer === undefined || dataTransfer === null) return
          const types = dataTransfer.types
          if (types === undefined || types === null || !Array.from(types).includes('Files')) return
          event.preventDefault()
          event.stopPropagation()
          setDragging(false)
          const files = Array.from(dataTransfer.files ?? [])
          if (files.length > 0) addFiles(rec, files)
        }

        const firstUploadError = rec.items.find(item => item.status === 'error')?.error
        const firstUploadErrorText = firstUploadError === undefined || firstUploadError === ''
          ? ''
          : firstUploadError === tImg('upload.failed')
            ? firstUploadError
            : `${tImg('upload.failed')}: ${firstUploadError}`
        const uploadingCount = rec.items.filter(item => item.status === 'uploading').length
        const failedCount = rec.items.filter(item => item.status === 'error').length
        const readyCount = rec.items.filter(item => item.status === 'ready' || item.status === 'sent').length
        const previewItem = previewId === null ? undefined : rec.items.find(item => item.id === previewId)
        const showBatchHint = pending.questions.length > 1 && !rec.sending && !rec.sent
        const subtitle = rec.sending
          ? tImg('subtitleSending')
          : rec.sent ? tImg('subtitleSent') : tImg('subtitle')
        let liveStatus = ''
        if (rec.sending) liveStatus = tImg('subtitleSending')
        else if (rec.sent) liveStatus = tImg('subtitleSent')
        else if (failedCount > 0) liveStatus = tImg('status.failed', { count: String(failedCount) })
        else if (uploadingCount > 0) liveStatus = tImg('status.uploading', { count: String(uploadingCount) })
        else if (readyCount > 0) liveStatus = tImg('status.ready', { count: String(readyCount) })

        const lightbox = previewItem === undefined ? null : h('div', {
          className: 'dsh-qi-lightbox',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': tImg('previewDialog'),
          onClick: (event) => {
            if (event.target === event.currentTarget) setPreviewId(null)
          },
        },
        h('div', { className: 'dsh-qi-lightbox-panel' },
          h('img', {
            className: 'dsh-qi-lightbox-img',
            src: previewItem.previewUrl,
            alt: previewItem.name || tImg('previewFallbackName'),
          }),
          h('div', { className: 'dsh-qi-lightbox-bar' },
            h('span', { className: 'dsh-qi-lightbox-name' }, previewItem.name || tImg('previewFallbackName')),
            h('button', {
              type: 'button',
              className: 'dsh-qi-add',
              autoFocus: true,
              onClick: () => setPreviewId(null),
            }, tImg('previewClose')))))
        const closeLightboxOnEscape = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          setPreviewId(null)
        }
        const portal = lightbox !== null && DocumentPortal !== null && DocumentPortal !== undefined
          ? h(DocumentPortal, { onKeyDown: closeLightboxOnEscape }, lightbox)
          : lightbox

        return h('div', {
          className: 'dsh-qi-wrap',
          onPasteCapture: handlePaste,
          onDragOver: handleDragOver,
          onDragLeave: handleDragLeave,
          onDrop: handleDrop,
        },
        h(Base, { ...props, matched: facade }),
        h('div', { className: 'dsh-qi-frame' },
          h('style', null, CSS),
          h('section', {
            className: `dsh-qi-dock${dragging ? ' dsh-qi-dragging' : ''}`,
            'aria-label': tImg('title'),
            'aria-busy': rec.sending || uploadingCount > 0 ? 'true' : undefined,
            'data-question-image-dock': '',
          },
          h('div', { className: 'dsh-qi-row' },
            h('span', { className: 'dsh-qi-badge' }, h(IconPicture, { size: 17 })),
            h('div', { className: 'dsh-qi-copy' },
              h('span', { className: 'dsh-qi-title' }, tImg('title')),
              h('span', { className: 'dsh-qi-sub' }, subtitle,
                showBatchHint ? ` · ${tImg('subtitleBatch', { count: String(pending.questions.length) })}` : '')),
            h('button', {
              type: 'button',
              className: 'dsh-qi-add',
              disabled: busy,
              onClick: openPicker,
            }, h(IconPlus), h('span', null, tImg('add')))),
          rec.items.length > 0 && h('div', { className: 'dsh-qi-strip', role: 'list' },
            rec.items.map((item) => {
              const name = item.name || tImg('previewFallbackName')
              const failed = item.status === 'error'
              return h('div', {
                key: item.id,
                className: 'dsh-qi-item',
                role: 'listitem',
              },
              h('button', {
                type: 'button',
                className: `dsh-qi-thumb${failed ? ' dsh-qi-error-border' : ''}`,
                'aria-label': failed ? tImg('retryAria', { name }) : tImg('previewAria', { name }),
                title: failed ? tImg('retryAria', { name }) : tImg('previewTitle'),
                onClick: () => {
                  if (failed) retryItem(rec, item)
                  else setPreviewId(item.id)
                },
              },
              item.previewUrl !== '' && h('img', { src: item.previewUrl, alt: name, draggable: false }),
              item.status === 'uploading' && h('span', { className: 'dsh-qi-status' },
                item.progress === null || item.progress === undefined
                  ? tImg('upload.uploading')
                  : tImg('upload.percent', { percent: String(item.progress) })),
              failed && h('span', { className: 'dsh-qi-status dsh-qi-error-text' }, tImg('retry'))),
              h('button', {
                type: 'button',
                className: 'dsh-qi-remove',
                disabled: busy,
                'aria-label': tImg('removeAria', { name }),
                title: tImg('removeAria', { name }),
                onClick: () => removeItem(rec, item.id),
              }, h(IconClose)))
            })),
          h('div', { className: 'dsh-qi-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, liveStatus),
          rec.error !== '' && h('div', { className: 'dsh-qi-error', role: 'alert' }, rec.error),
          firstUploadErrorText !== '' && h('div', {
            className: 'dsh-qi-error', role: 'alert',
          }, firstUploadErrorText),
          h('input', {
            ref: inputRef,
            type: 'file',
            accept: 'image/png,image/jpeg,image/webp,image/gif',
            multiple: true,
            style: { display: 'none' },
            onChange: pickFiles,
          }))),
        portal)
      }

      const core = ctx.slots && ctx.slots._core
      function findBaseEntry() {
        if (core === undefined || core === null || typeof core.entries !== 'function') return undefined
        const entries = core.entries(SLOT)
        let fallback
        for (const entry of entries) {
          if (entry.component === QuestionImagesComposer) continue
          if (entry.component === undefined || entry.component === null) continue
          if (entry.component.name === 'QuestionComposer') return entry
          if (fallback === undefined && entry.locale === 'question' && typeof entry.inject === 'function') fallback = entry
        }
        return fallback
      }

      function selectQuestion(owner) {
        const pending = owner === null || owner === undefined ? undefined : owner.pendingInteraction
        return isLiveQuestion(pending) ? pending : null
      }

      if (core === undefined || core === null) {
        console.error('[dsh-ask-pic] slot core is unavailable; the question card was not wrapped')
        return
      }

      const stopInjection = ctx.slots.inject(SLOT, () => {
        let active = true
        let syncing = false
        let currentBase
        let disposeRegistration

        const sync = () => {
          if (!active || syncing) return
          syncing = true
          try {
            const base = findBaseEntry()
            if (base === currentBase && disposeRegistration !== undefined) return
            if (disposeRegistration !== undefined) {
              disposeRegistration()
              disposeRegistration = undefined
            }
            currentBase = base
            if (base === undefined) return
            try {
              disposeRegistration = ctx.slots.register({
                name: SLOT,
                // The original ask-user composer registers at the default priority 0.
                // Stay after earlier intent-specific takeovers (approval cards, etc.)
                // so only questions they decline reach this wrapper.
                priority: -0.5,
                select: selectQuestion,
                ...(base.locale === undefined ? {} : { locale: base.locale }),
                ...(base.store === undefined ? {} : { store: base.store }),
                ...(base.inject === undefined ? {} : { inject: base.inject }),
              }, QuestionImagesComposer)
            } catch (error) {
              currentBase = undefined
              disposeRegistration = undefined
              console.error('[dsh-ask-pic] could not wrap the question composer:', error)
            }
          } finally {
            syncing = false
          }
        }

        const stopListening = ctx.on('slots/changed', (key) => {
          if (key === SLOT) sync()
        })
        sync()
        const retry = setTimeout(sync, 300)

        return () => {
          active = false
          clearTimeout(retry)
          if (typeof stopListening === 'function') stopListening()
          if (disposeRegistration !== undefined) disposeRegistration()
          disposeRegistration = undefined
          currentBase = undefined
        }
      })

      ctx.effect(() => () => {
        if (typeof stopInjection === 'function') stopInjection()
        for (const timer of cleanupTimers) clearTimeout(timer)
        cleanupTimers.clear()
        for (const rec of records.values()) {
          for (const item of rec.items) {
            item.removed = true
            item.controller?.abort()
            URL.revokeObjectURL(item.previewUrl)
          }
        }
        records.clear()
      }, 'dsh-ask-pic: question cards and uploads')
    }

    return { inject: ['slots', 'locale', 'sessions', 'fileUpload'], apply }
  },
})
