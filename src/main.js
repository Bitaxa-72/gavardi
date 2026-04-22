import './global.css';
import './components/header/header.css';
import './components/hero/hero.css';
import './components/step1/step1.css';
import './components/step2/step2.css';
import './components/step3/step3.css';
import './components/contacts/contacts.css';

import headerTemplate from './components/header/header.html?raw';
import heroTemplate from './components/hero/hero.html?raw';
import step1Template from './components/step1/step1.html?raw';
import step2Template from './components/step2/step2.html?raw';
import step3Template from './components/step3/step3.html?raw';
import contactsTemplate from './components/contacts/contacts.html?raw';

function load(targetSelector, template) {
  const target = document.querySelector(targetSelector);

  if (!target) {
    return;
  }

  target.innerHTML = template.trim();
}

load('#header-slot', headerTemplate);
load('#hero-slot', heroTemplate);
load('#step1-slot', step1Template);
load('#step2-slot', step2Template);
load('#step3-slot', step3Template);
load('#contacts-slot', contactsTemplate);

function scrollToSection(selector) {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initSingleSelect(cardSelector, onChange) {
  const cards = document.querySelectorAll(cardSelector);
  const inputs = Array.from(document.querySelectorAll(`${cardSelector} input[type="checkbox"]`));

  cards.forEach((card) => {
    const input = card.querySelector('input[type="checkbox"]');

    if (!input) {
      return;
    }

    const syncState = () => {
      card.classList.toggle('is-selected', input.checked);
    };

    syncState();
    input.addEventListener('change', () => {
      if (input.checked) {
        inputs.forEach((otherInput) => {
          if (otherInput !== input) {
            otherInput.checked = false;
            otherInput.closest(cardSelector)?.classList.remove('is-selected');
          }
        });
      }

      syncState();
      onChange?.(input.checked ? input.value : '', card, input);
    });
  });
}

function initFlow() {
  const state = {
    service: '',
    tool: '',
  };

  const step2 = document.querySelector('#tools');
  const step3 = document.querySelector('[data-step3]');
  const step2Selection = document.querySelector('[data-step2-selection]');
  const serviceOutput = document.querySelector('[data-summary-service]');
  const toolOutput = document.querySelector('[data-summary-tool]');
  const successService = document.querySelector('[data-success-service]');
  const successTool = document.querySelector('[data-success-tool]');
  const selectedServiceInput = document.querySelector('[data-selected-service]');
  const selectedToolInput = document.querySelector('[data-selected-tool]');

  const syncFlow = () => {
    const hasService = Boolean(state.service);
    const hasTool = Boolean(state.tool);

    step2?.classList.toggle('is-locked', !hasService);
    step3?.classList.toggle('is-locked', !(hasService && hasTool));

    if (step2Selection) {
      step2Selection.textContent = hasService
        ? `Вы выбрали услугу: ${state.service}`
        : 'Сначала выберите услугу на первом шаге.';
    }

    if (serviceOutput) {
      serviceOutput.textContent = state.service || 'Не выбрано';
    }

    if (toolOutput) {
      toolOutput.textContent = state.tool || 'Не выбрано';
    }

    if (successService) {
      successService.textContent = state.service || 'Не выбрано';
    }

    if (successTool) {
      successTool.textContent = state.tool || 'Не выбрано';
    }

    if (selectedServiceInput) {
      selectedServiceInput.value = state.service;
    }

    if (selectedToolInput) {
      selectedToolInput.value = state.tool;
    }
  };

  initSingleSelect('[data-step1-card]', (value) => {
    state.service = value;
    state.tool = '';

    document.querySelectorAll('[data-step2-card] input[type="checkbox"]').forEach((input) => {
      input.checked = false;
      input.closest('[data-step2-card]')?.classList.remove('is-selected');
    });

    syncFlow();

    if (value) {
      scrollToSection('#tools');
    }
  });

  initSingleSelect('[data-step2-card]', (value) => {
    if (!state.service) {
      return;
    }

    state.tool = value;
    syncFlow();

    if (value) {
      scrollToSection('#request');
    }
  });

  syncFlow();

  return {
    getState: () => ({ ...state }),
    resetAll: () => {
      state.service = '';
      state.tool = '';

      document.querySelectorAll('[data-step1-card] input[type="checkbox"]').forEach((input) => {
        input.checked = false;
        input.closest('[data-step1-card]')?.classList.remove('is-selected');
      });

      document.querySelectorAll('[data-step2-card] input[type="checkbox"]').forEach((input) => {
        input.checked = false;
        input.closest('[data-step2-card]')?.classList.remove('is-selected');
      });

      syncFlow();
    },
  };
}

const flow = initFlow();

function initStep3() {
  const section = document.querySelector('[data-step3]');
  const form = document.querySelector('[data-step3-form]');
  const success = document.querySelector('[data-step3-success]');

  if (!section || !form || !success) {
    return;
  }

  const phoneInput = form.querySelector('#phone');
  const messengerInput = form.querySelector('#messenger');
  const contactError = form.querySelector('[data-contact-error]');
  const resetButton = success.querySelector('[data-step3-reset]');
  const selectedServiceInput = form.querySelector('[data-selected-service]');
  const selectedToolInput = form.querySelector('[data-selected-tool]');

  const updateContactError = () => {
    const hasPhone = phoneInput?.value.trim();
    const hasMessenger = messengerInput?.value.trim();
    const isValid = Boolean(hasPhone || hasMessenger);

    if (contactError) {
      contactError.hidden = isValid;
    }

    if (phoneInput) {
      phoneInput.setCustomValidity(isValid ? '' : 'Укажите телефон или мессенджер для связи.');
    }

    if (messengerInput) {
      messengerInput.setCustomValidity(isValid ? '' : 'Укажите телефон или мессенджер для связи.');
    }

    return isValid;
  };

  phoneInput?.addEventListener('input', updateContactError);
  messengerInput?.addEventListener('input', updateContactError);

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const currentState = flow?.getState?.() ?? { service: '', tool: '' };

    if (!currentState.service) {
      scrollToSection('#services');
      return;
    }

    if (!currentState.tool) {
      scrollToSection('#tools');
      return;
    }

    const hasContact = updateContactError();
    const isValid = form.reportValidity() && hasContact;

    if (!isValid) {
      if (!hasContact) {
        phoneInput?.focus();
      }

      return;
    }

    if (selectedServiceInput) {
      selectedServiceInput.value = currentState.service;
    }

    if (selectedToolInput) {
      selectedToolInput.value = currentState.tool;
    }

    form.hidden = true;
    success.hidden = false;
    section.classList.add('is-success');
    scrollToSection('#request');
  });

  resetButton?.addEventListener('click', () => {
    form.reset();
    updateContactError();
    form.hidden = false;
    success.hidden = true;
    section.classList.remove('is-success');
    flow?.resetAll?.();
    scrollToSection('#services');
  });
}

initStep3();
