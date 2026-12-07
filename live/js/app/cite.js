// Copy buttons for the Cite blocks on /papers/. Without JavaScript the
// citations are still there to select; this only adds the button.
for (const pre of document.querySelectorAll('.rs-cite pre')) {
  const btn = pre.parentElement.querySelector('.rs-copy');
  if (!btn || !navigator.clipboard) continue;
  btn.hidden = false;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      btn.textContent = 'Copied';
    } catch {
      btn.textContent = 'Select and copy';
    }
    setTimeout(() => { btn.textContent = 'Copy BibTeX'; }, 2000);
  });
}
