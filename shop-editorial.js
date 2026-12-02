/* Enhance the existing shop without replacing its color/view handlers. */
(() => {
  if (!document.body.classList.contains('equipment-page')) return;
  const racket = document.getElementById('racket-view');
  const point = document.querySelector('#racket .detail-point');
  const note = document.getElementById('detail-carbon');
  if (racket && point) {
    const synchronizeDetail = () => {
      const isDetail = /racket-front(?:-\d+)?\.(?:webp|png)(?:\?.*)?$/.test(racket.getAttribute('src') || '');
      point.hidden = !isDetail;
      if (!isDetail) {
        point.setAttribute('aria-expanded', 'false');
        if (note) note.hidden = true;
      }
    };
    new MutationObserver(synchronizeDetail).observe(racket, {attributes:true, attributeFilter:['src']});
    synchronizeDetail();
  }
  const caption = document.getElementById('kit-caption');
  if (caption) { caption.setAttribute('aria-live', 'polite'); caption.setAttribute('aria-atomic', 'true'); }
})();
