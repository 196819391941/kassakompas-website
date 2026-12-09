const emailLink = document.querySelector('.contact-email');
const copyButton = document.querySelector('.copy-email');
const copyStatus = document.getElementById('copy-email-status');
const [copied, copyFailed] = copyStatus.children;

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  copied.hidden = true;
  copyFailed.hidden = true;
  try {
    await navigator.clipboard.writeText(emailLink.textContent.trim());
    copied.hidden = false;
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(emailLink);
    selection?.removeAllRanges();
    selection?.addRange(range);
    copyFailed.hidden = false;
  }
});
