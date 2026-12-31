const switcher = document.querySelector('.compare');
if (switcher) {
  const choices = [...switcher.querySelectorAll('button')];
  const versions = [...document.querySelectorAll('.version')];
  const display = index => choices.forEach((button, i) => {
    button.setAttribute('aria-pressed', i === index);
    versions[i].hidden = i !== index;
  });
  choices.forEach((button, i) => button.onclick = () => display(i));
  display(1);
  switcher.hidden = false;
}
const estimate = document.querySelector('.estimate');
if (estimate) {
  const inputs = [...estimate.querySelectorAll('input')];
  const result = estimate.querySelector('output');
  const update = () => {
    if (inputs.some(input => !input.value || !input.validity.valid)) {
      result.textContent = 'Enter 0–100,000 tasks and 0–1,440 minutes per task.';
      return;
    }
    const [count, current, after] = inputs.map(input => input.valueAsNumber);
    const minutes = count * (current - after) * 4;
    const hours = Math.abs(minutes) >= 60;
    const n = Math.abs(minutes) / (hours ? 60 : 1);
    const amount = n < .05 ? 'Under 0.1' : n.toLocaleString('en-GB', {maximumFractionDigits:1});
    result.textContent = !minutes ? 'No change in time over four weeks' :
      amount + (hours ? ' hour' : ' minute') + (amount === '1' ? '' : 's') +
      (minutes > 0 ? ' freed' : ' extra') + ' every four weeks';
  };
  estimate.addEventListener('input', update);
  update();
}
