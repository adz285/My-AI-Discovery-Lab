// Only predefined, public examples travel between a guide and its enquiry form.
(() => {
  const plans = {
    starter: ['website-design', 'Website design', 'I’d like a quote for a one-page website with my services, examples of my work and an enquiry form.'],
    refresh: ['website-design', 'Website design', 'Can you review my existing website and quote for improving how people get in touch?'],
    shop: ['ecommerce-websites', 'Ecommerce website design', 'I need an online shop. Please help me plan product choices, delivery and checkout.'],
    handover: ['workflow-automation', 'Business automation', 'I’d like new enquiries assigned to someone and a follow-up task created automatically.'],
    whatsapp: ['workflow-automation', 'WhatsApp automation', 'I’d like help planning WhatsApp replies and reminders, including when a person takes over and when messages stop.'],
    drafts: ['ai-integration', 'AI integration', 'Could AI draft replies from our approved answers and flag missing details for a person to review?'],
    sync: ['api-integration', 'API integration', 'I’d like to connect two systems and make sure a retried order cannot create a second dispatch.'],
    dashboard: ['custom-business-software', 'Custom business software', 'I’d like a dashboard that shows which orders need a decision, why they are waiting and who can release them.'],
    stock: ['ecommerce-automation', 'Ecommerce automation', 'I’d like to review stock reservations and prevent orders being released when an item is unavailable.']
  };
  const form = document.querySelector('form.request');
  if (form) {
    const ref = new URLSearchParams(location.search).get('brief');
    if (!Object.hasOwn(plans, ref)) return;
    const [slug, service, copy] = plans[ref];
    if (form.elements.submission_source.value !== slug || form.elements.message.value) return;
    if (![...form.elements.project.options].some(o => o.value === service)) return;
    form.elements.project.value = service;
    form.elements.message.value = copy;
    form.elements.entry.value = 'guide-' + ref;
    const label = document.createElement('small');
    label.className = 'draft-note';
    label.textContent = 'Your draft is ready to edit. Add your town or the tools you use if helpful. Nothing has been sent.';
    form.elements.message.closest('label').before(label);
    form.addEventListener('reset', () => label.remove(), {once:true});
    return;
  }

  const planner = document.querySelector('[data-planner]');
  if (!planner) return;
  const selector = planner.querySelector('select');
  const summary = planner.querySelector('output');
  const link = planner.querySelector('a');
  function update() {
    const ref = selector.value;
    const [slug, , copy] = plans[ref];
    summary.textContent = copy;
    link.href = '/' + slug + '/?brief=' + ref + '#contact';
  }
  update();
  planner.hidden = false;
  selector.addEventListener('change', update);
  link.addEventListener('click', () => window.gtag?.('event','brief_selected',{item:selector.value}));
})();
