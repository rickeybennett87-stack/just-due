const worksheets = document.getElementById('worksheets');
const status = document.getElementById('worksheet-status');
const worksheetKey = 'justdue-worksheets-v1';
const readFields = () => Object.fromEntries(new FormData(worksheets));

document.getElementById('worksheet-actions').hidden = false;
try {
  const saved = JSON.parse(localStorage.getItem(worksheetKey) || '{}');
  for (const key of ['demand', 'chronology']) {
    if (typeof saved?.[key] === 'string') worksheets.elements[key].value = saved[key];
  }
} catch {
  status.textContent = 'Saved worksheets could not be read.';
}
worksheets.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    localStorage.setItem(worksheetKey, JSON.stringify(readFields()));
    status.textContent = 'Worksheets saved in this browser.';
  } catch {
    status.textContent = 'Saving failed. Download a copy before leaving.';
  }
});
document.getElementById('download-worksheets').addEventListener('click', () => {
  const {demand, chronology} = readFields();
  const draft = `JUST DUE — WORKING DRAFT\n\nDEMAND LETTER\n${demand}\n\nCASE CHRONOLOGY\n${chronology}\n`;
  const url = URL.createObjectURL(new Blob([draft], {type: 'text/plain'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'just-due-worksheets.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});
