# Changelog

## [1.0.0] - 2026-12-20

### Added

- First public release of **AskPic** (`dsh-ask-pic`).
- 「回答附图」栏 for live, generic `ask_user_question` cards.
- Add / paste / drag-and-drop PNG, JPEG, WebP and GIF images (up to 8 per batch).
- Thumbnail preview, upload progress, failed-upload retry and remove.
- Localized UI (zh / en) and an original icon.
- Delivers images through DSH's own `fileUpload.uploadImage` and
  `session.prompt(content, 'steer')` path, after which the native answer is
  submitted as usual.
- Bilingual accessible labels and an `aria-live` upload status.

### Verified with

- DSH `0.3.0-rc.4` on Windows Desktop: live question-card render, real image
  upload to a receipt, and an end-to-end test where a submitted image reached
  the model as a supplementary user message.

[1.0.0]: https://github.com/Fuzhou-Forecast/dsh-ask-pic/releases/tag/v1.0.0
