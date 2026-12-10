export function createDialog(root, beforeOpen) {
  const dialog = root.querySelector('#dialog');
  root
    .querySelector('#close-dialog')
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  });
  // Body is trusted application markup. User data must be escaped before use.
  return (title, body) => {
    beforeOpen();
    root.querySelector('#dialog-title').textContent = title;
    root.querySelector('#dialog-body').innerHTML = body;
    dialog.showModal();
  };
}
