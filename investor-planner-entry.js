// Saved work stays on this device; no personal data is sent from this entry block.
(() => {
  const resume = document.getElementById('planner-resume');
  if (!resume) return;
  try {
    const saved = JSON.parse(localStorage.getItem('p4p-guided-builder-v1'));
    if (saved && Array.isArray(saved.items) && saved.width >= 5 && saved.width <= 120 && saved.depth >= 5 && saved.depth <= 120) resume.hidden = false;
  } catch { /* The native start form also works when browser storage is unavailable. */ }
})();
