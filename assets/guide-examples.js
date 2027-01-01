(() => {
  const panel = document.querySelector('[data-example]');
  if (!panel) return;
  const result = panel.querySelector('output');
  const fields = panel.querySelectorAll('select');
  const kind = panel.dataset.example;
  function render() {
    const [first, second] = [...fields].map(field => field.value);
    if (kind === 'cost') {
      const care = Number(first) * Number(second);
      result.textContent = 'From £' + (79 + care) + ' over ' + second + ' months. £79 for the build' +
        (care ? ' plus £' + care + ' for Lab hosting and care.' : '. Your own hosting costs are separate.');
    } else if (kind === 'reply') {
      if (second === 'stop') result.textContent = 'Stop. Cancel the reminder and record the opt-out. Flag any open job for staff review.';
      else if (first === 'won') result.textContent = 'Cancel the quote reminder. Check the booking with the team before confirming a date.';
      else if (first === 'question') result.textContent = 'Pause the reminder. Give the conversation to a person who can answer the customer’s question.';
      else if (second === 'missing') result.textContent = 'Hold the WhatsApp reminder. There is no recorded permission for this type of follow-up.';
      else result.textContent = 'Prepare a reminder for staff review. Check the account rules and any template requirements before sending.';
    } else if (kind === 'orders') {
      const orders = first === 'retry' ? ['A12','A12'] : ['A12','B14'];
      const available = Number(second);
      const unique = new Set(orders);
      const packed = Math.min(unique.size, available);
      result.textContent = orders.join(' + ') + ' → ' + packed + ' packing ' + (packed === 1 ? 'slip' : 'slips') +
        '. Duplicates ignored: ' + (orders.length - unique.size) + '. Orders awaiting stock: ' + (unique.size - packed) + '.';
    }
  }
  render();
  panel.hidden = false;
  panel.addEventListener('change', () => {
    render();
    window.gtag?.('event', 'guide_example', {item:kind});
  });
})();
