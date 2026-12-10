export function createNotice(element) {
  let timer;
  return (text) => {
    element.textContent = text;
    element.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => element.classList.remove('show'), 3500);
  };
}
