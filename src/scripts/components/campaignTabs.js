export default function initCampaignTabs(root) {
    const strip = root.querySelector('[data-campaign-tab-strip]');
    const header = strip.parentElement;
    const pill = root.querySelector('[data-campaign-pill]');
    const content = root.querySelector('[data-campaign-panels]');
    const tabs = [...root.querySelectorAll('[data-campaign-tab]')];
    const panels = new Map([...root.querySelectorAll('[data-campaign-panel]')].map((panel) => [panel.dataset.campaignPanel, panel]));
    const balance = root.querySelector('[data-campaign-balance]');
    const ticketNumber = root.querySelector('[data-campaign-ticket-number]');
    const ticketWords = root.querySelectorAll('[data-campaign-ticket-word]');
    const participants = root.querySelector('[data-campaign-participants]');
    const ticketTotal = Number(panels.get('tickets').dataset.sampleTickets);
    const participant = root.hasAttribute('data-campaign-participant');
    const previewTickets = !participant && Number(new URLSearchParams(location.search).get('tickets')) === ticketTotal && ticketTotal > 0;
    const formatter = new Intl.NumberFormat(document.documentElement.lang || 'ru');
    const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const easing = 'cubic-bezier(.23, 1, .32, 1)';
    let selected = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
    let leavingPanel;
    let exitAnimation;
    let layoutAnimations = [];

    if (previewTickets) {
        root.querySelector('[data-campaign-empty]').hidden = true;
        root.querySelector('[data-campaign-ticket-list]').hidden = false;
        const overviewCount = root.querySelector('[data-campaign-overview-tickets]');
        if (overviewCount) overviewCount.textContent = formatter.format(ticketTotal);
        for (const word of ticketWords) {
            if (!balance?.contains(word)) word.textContent = ` ${word.dataset.sample}`;
        }
    }

    function updatePill(scroll, animate = false) {
        const left = selected.offsetLeft;
        const width = selected.offsetWidth;
        pill.style.left = `${left}px`;
        pill.style.width = `${width}px`;
        if (scroll) {
            const edgeOffset = strip.scrollWidth > strip.clientWidth ? 9 : 0;
            strip.scrollTo({
                left: left - (strip.clientWidth - width) / 2 + edgeOffset,
                behavior: animate && !reducedMotion() ? 'smooth' : 'instant',
            });
        }
        strip.classList.toggle('is-scrolled', strip.scrollLeft > 1);
        strip.classList.toggle('has-more', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1);
    }

    function countTo(element, target, duration, done) {
        if (reducedMotion()) {
            element.textContent = formatter.format(target);
            done?.();
            return;
        }
        const start = performance.now();
        element.textContent = '0';
        function tick(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - (1 - progress) ** 3;
            element.textContent = formatter.format(Math.round(target * eased));
            if (progress === 1) done?.();
            else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    function settleOutgoing() {
        if (!leavingPanel) return;
        exitAnimation?.cancel();
        exitAnimation = undefined;
        leavingPanel.hidden = true;
        leavingPanel.classList.remove('is-leaving');
        leavingPanel = undefined;
    }

    function switchTab(name, animate = true) {
        const nextPanel = panels.get(name);
        if (!nextPanel) return;
        const nextTab = tabs.find((tab) => tab.dataset.campaignTab === name);
        const previousPanel = panels.get(selected.dataset.campaignTab);
        if (nextTab !== selected) {
            const regions = [header, content].map((element) => ({
                element,
                from: Math.round(element.getBoundingClientRect().height),
            }));
            const paddingBefore = Math.round(parseFloat(getComputedStyle(root).paddingBottom));
            settleOutgoing();
            layoutAnimations.forEach((animation) => animation.cancel());
            layoutAnimations = [];
            previousPanel.classList.remove('is-entering');
            previousPanel.inert = true;
            nextPanel.hidden = false;
            nextPanel.inert = false;
            selected.setAttribute('aria-selected', 'false');
            selected.tabIndex = -1;
            nextTab.setAttribute('aria-selected', 'true');
            nextTab.tabIndex = 0;
            selected = nextTab;
            if (balance) balance.hidden = name !== 'tickets';

            if (animate) {
                leavingPanel = previousPanel;
                previousPanel.classList.add('is-leaving');
                nextPanel.classList.add('is-entering');
                const move = !reducedMotion();
                const duration = move ? 120 : 150;
                const end = move ? { opacity: 0, transform: 'translateY(-8px)' } : { opacity: 0 };
                const animation = previousPanel.animate([{ opacity: 1 }, end], { duration, easing: 'ease-in', fill: 'forwards' });
                exitAnimation = animation;
                animation.onfinish = () => {
                    if (animation === exitAnimation) settleOutgoing();
                };
                if (move) {
                    const sizingTiming = { duration: 300, easing };
                    for (const { element, from } of regions) {
                        const to = Math.round(element.getBoundingClientRect().height);
                        if (from === to) continue;
                        layoutAnimations.push(element.animate([
                            { height: `${from}px`, overflow: 'clip' },
                            { height: `${to}px`, overflow: 'clip' },
                        ], sizingTiming));
                    }
                    const paddingAfter = Math.round(parseFloat(getComputedStyle(root).paddingBottom));
                    if (paddingBefore !== paddingAfter) {
                        layoutAnimations.push(root.animate([
                            { paddingBottom: `${paddingBefore}px` },
                            { paddingBottom: `${paddingAfter}px` },
                        ], sizingTiming));
                    }
                }
            } else {
                previousPanel.hidden = true;
            }
        }

        updatePill(true, animate);
    }

    const hashTab = () => location.hash.slice(1);
    const updateHash = (name) => {
        if (hashTab() !== name) history.replaceState(history.state, '', `#${name}`);
    };
    function selectTab(name) {
        switchTab(name);
        updateHash(name);
    }

    strip.addEventListener('click', (event) => {
        const tab = event.target.closest('[data-campaign-tab]');
        if (tab) selectTab(tab.dataset.campaignTab);
    });
    strip.addEventListener('keydown', (event) => {
        const index = tabs.indexOf(event.target);
        if (index === -1) return;
        const nextIndexes = {
            ArrowLeft: (index + tabs.length - 1) % tabs.length,
            ArrowRight: (index + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        };
        const nextIndex = nextIndexes[event.key];
        if (nextIndex === undefined) return;
        event.preventDefault();
        const nextTab = tabs[nextIndex];
        selectTab(nextTab.dataset.campaignTab);
        nextTab.focus({ preventScroll: true });
    });
    strip.addEventListener('scroll', () => updatePill(false), { passive: true });
    const resizeObserver = new ResizeObserver(() => updatePill(false));
    resizeObserver.observe(strip);
    for (const tab of tabs) resizeObserver.observe(tab);

    const onExternalTab = (event) => {
        if (panels.has(event.detail)) selectTab(event.detail);
    };
    root.addEventListener('promo:tab', onExternalTab);
    document.addEventListener('promo:tab', (event) => {
        if (!(event.target instanceof Node) || !root.contains(event.target)) onExternalTab(event);
    });
    window.addEventListener('hashchange', () => switchTab(hashTab()));

    const questions = [...root.querySelectorAll('[data-campaign-question]')];
    let questionScroll;
    root.addEventListener('click', (event) => {
        const link = event.target.closest('[data-campaign-select]');
        if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            const tab = tabs.find((item) => item.dataset.campaignTab === link.dataset.campaignSelect);
            if (tab) {
                selectTab(tab.dataset.campaignTab);
                tab.focus({ preventScroll: true });
            }
        }

        const question = event.target.closest('[data-campaign-question]');
        if (!question) return;
        const willOpen = question.getAttribute('aria-expanded') === 'false';
        for (const item of questions) {
            const expanded = item === question && willOpen;
            item.setAttribute('aria-expanded', String(expanded));
            const answer = document.getElementById(item.getAttribute('aria-controls'));
            answer.inert = !expanded;
        }
        clearTimeout(questionScroll);
        if (willOpen) {
            questionScroll = setTimeout(() => {
                if (!question.isConnected || panels.get('faq').hidden) return;
                const top = question.getBoundingClientRect().top;
                if (top < 0) window.scrollBy({ top: top - 16, behavior: reducedMotion() ? 'instant' : 'smooth' });
            }, reducedMotion() ? 0 : 250);
        }
    });

    switchTab(panels.has(hashTab()) ? hashTab() : selected.dataset.campaignTab, false);
    root.classList.add('is-ready');

    if ((participant || previewTickets) && ticketNumber && ticketTotal > 0) {
        const word = balance.querySelector('[data-campaign-ticket-word]');
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            word.textContent = ` ${word.dataset.zero}`;
            countTo(ticketNumber, ticketTotal, 600, () => {
                word.textContent = ` ${word.dataset.sample}`;
            });
        });
        observer.observe(ticketNumber);
    }

    if (participants) {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            countTo(participants, Number(participants.dataset.campaignParticipants), 800);
        });
        observer.observe(participants);
    }
}
