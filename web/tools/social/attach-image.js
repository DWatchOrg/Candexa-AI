// Attaches an image from a public URL to a platform's post box, so a posting run never needs a file on a computer.
// Run it in the page with the composer open and the media input present (see RUNBOOK.md). Example:
//   cxAttach('https://www.candexa.ai/social/launch-talent-square.jpg', 'launch.jpg', 'input[type=file]')
window.cxAttach = async (url, name, selector) => {
  const r = await fetch(url, { mode: 'cors' });
  if (!r.ok) throw new Error('image ' + r.status);
  const b = await r.blob();
  const inputs = Array.from(document.querySelectorAll(selector || 'input[type=file]'));
  const input = inputs.find((i) => !i.accept || /image/.test(i.accept)) || inputs[0];
  if (!input) throw new Error('no file input on this page');
  const dt = new DataTransfer();
  dt.items.add(new File([b], name || 'image.jpg', { type: b.type || 'image/jpeg' }));
  input.files = dt.files;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  return 'attached ' + (name || 'image.jpg') + ' ' + b.size + ' bytes';
};
