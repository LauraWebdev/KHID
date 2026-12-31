const SHOW_DELAY = 500;
const GAP = 6;
const MARGIN = 6;

let tooltip = null;
let timer = null;

function hide() {
    clearTimeout(timer);
    tooltip?.remove();
    tooltip = null;
}

function show(element) {
    hide();
    if (!element.isConnected || !element.tooltipText) return;

    tooltip = document.createElement('div');
    tooltip.className = 'app-tooltip';
    tooltip.textContent = element.tooltipText;
    tooltip.popover = 'manual';
    document.body.append(tooltip);
    tooltip.showPopover();

    const target = element.getBoundingClientRect();
    const { width, height } = tooltip.getBoundingClientRect();
    const left = Math.min(Math.max(target.left + target.width / 2 - width / 2, MARGIN), window.innerWidth - width - MARGIN);
    const below = target.bottom + GAP;
    const top = below + height > window.innerHeight - MARGIN ? target.top - GAP - height : below;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
}

function update(element, { value }) {
    element.tooltipText = value || '';
    if (value && element.textContent.trim() === '') {
        element.setAttribute('aria-label', value);
    }
}

const onEnter = (event) => {
    const element = event.currentTarget;
    clearTimeout(timer);
    timer = setTimeout(() => show(element), SHOW_DELAY);
};
export default {
    mounted(element, binding) {
        update(element, binding);
        element.addEventListener('mouseenter', onEnter);
        for (const type of ['mouseleave', 'mousedown', 'blur', 'keydown']) {
            element.addEventListener(type, hide);
        }
    },
    updated: update,
    unmounted: hide,
};
