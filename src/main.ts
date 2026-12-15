import './style.css'

const articleUrl = new URL(window.location.href)
articleUrl.hash = ''

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-share-param]')) {
  const shareUrl = new URL(link.href)
  shareUrl.searchParams.set(link.dataset.shareParam!, articleUrl.href)
  link.href = shareUrl.href
}

