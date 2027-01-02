(() => {
  const task = document.querySelector('#workflow-task');
  const form = document.querySelector('form.request');
  const versions = [...document.querySelectorAll('.showcase .version')];
  const examples = {
    handover: [
      ...versions.flatMap(v => [v.querySelector('h3').textContent, v.querySelector('p').textContent]),
      'Can you quote for adding each new website enquiry to a shared tracker and alerting the person who handles quotes?'
    ],
    quotes: [
      'Which quotes still need a call?',
      'You check sent emails against a spreadsheet every morning. A customer who accepted yesterday is still on the list.',
      'Only open quotes need a reminder.',
      'When a follow-up is due, the workflow checks the quote status. An open quote creates a call task for its owner. Accepted or declined quotes are skipped.',
      'Can you quote for reminding us when an open quote needs a follow-up and skipping accepted or declined quotes?'
    ],
    orders: [
      'The packing list lives in the inbox.',
      'Someone copies each order into a dispatch sheet and checks whether payment has cleared before telling the packing team.',
      'A paid order goes to the packing team.',
      'A payment confirmation adds the order reference to the dispatch list and alerts the team. Unpaid checkouts stay out of the queue.',
      'Can you quote for adding paid orders to our dispatch list and alerting the packing team?'
    ]
  };
  const event = (name, item) => window.gtag?.('event', name, {item, service_name:'Business automation'});
  task.hidden = false;
  task.onchange = () => {
    const example = examples[task.value];
    versions.forEach((v,i) => {
      v.querySelector('h3').textContent = example[i*2];
      v.querySelector('p').textContent = example[i*2+1];
    });
    event('workflow_example', task.value);
  };
  document.querySelector('.estimate').addEventListener('change', () => event('calculator_used','workflow'), {once:true});

  const {message, project, entry} = form.elements;
  const note = document.createElement('small');
  note.className = 'draft-note';
  message.closest('label').before(note);
  let draft;
  function clearDraft() {
    draft = null;
    note.hidden = true;
  }
  clearDraft();
  form.addEventListener('reset', clearDraft);
  message.addEventListener('input', clearDraft);
  document.querySelectorAll('[data-draft]').forEach(link => {
    link.hidden = false;
    link.onclick = () => {
      const ref = link.dataset.draft === 'calculator' ? 'calculator' : task.value;
      if ((message.value && message.value !== draft) || project.value !== 'Business automation') return;
      draft = ref === 'calculator'
        ? 'Can you help me check whether automating a recurring task is worth the cost and quote for the first workflow?'
        : examples[ref][4];
      message.value = draft;
      entry.value = 'workflow-' + ref;
      note.textContent = 'Edit your draft below. Add the apps you use and how often you do this task. Nothing has been sent.';
      note.hidden = false;
      event('brief_selected', entry.value);
    };
  });
})();
