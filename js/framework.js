// --- Mini Javascript Framework ---

(function(global) {
/**
 * 1. Reactive State Management (Store)
 * A simple pub/sub store for managing global state.
 */
class Store {
    constructor(initialState = {}) {
        this.state = new Proxy(initialState, {
            set: (target, key, value) => {
                target[key] = value;
                this.notify(key, value);
                return true;
            }
        });
        this.listeners = [];
    }

    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notify(key, value) {
        this.listeners.forEach(listener => listener(this.state, key, value));
    }
}

/**
 * 2. Client-Side Routing (Router)
 * Simple hash-based router.
 */
class Router {
    constructor(routes, renderTarget) {
        this.routes = routes;
        this.renderTarget = renderTarget;
        this.currentRoute = null;

        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    }

    handleRoute() {
        const hash = window.location.hash || '#/';
        const route = this.routes.find(r => r.path === hash) || this.routes.find(r => r.path === '*');
        
        if (route && this.currentRoute !== route.path) {
            this.currentRoute = route.path;
            if (this.renderTarget) {
                this.renderTarget.innerHTML = '';
                const component = new route.component();
                this.renderTarget.appendChild(component.render());
                component.mounted();
            }
        }
    }

    navigate(path) {
        window.location.hash = path;
    }
}

/**
 * 3. Component Base Class
 * For declarative rendering.
 */
class Component {
    constructor(props = {}) {
        this.props = props;
        this.element = null;
    }

    // Override this in subclasses
    template() {
        return `<div></div>`;
    }

    // Called after the component is added to DOM
    mounted() {}

    render() {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = this.template().trim();
        this.element = wrapper.firstChild;
        this.bindEvents(this.element);
        return this.element;
    }

    /**
     * 4. Declarative Event Binding
     * Looks for data-event attributes like data-click="methodName"
     */
    bindEvents(element) {
        const eventTypes = ['click', 'input', 'submit', 'change'];
        
        eventTypes.forEach(eventType => {
            const elementsWithEvent = element.querySelectorAll(`[data-${eventType}]`);
            
            // Check the root element as well
            if (element.hasAttribute(`data-${eventType}`)) {
                this._attachEvent(element, eventType);
            }
            
            elementsWithEvent.forEach(el => {
                this._attachEvent(el, eventType);
            });
        });
    }

    _attachEvent(el, eventType) {
        const methodName = el.getAttribute(`data-${eventType}`);
        if (typeof this[methodName] === 'function') {
            el.addEventListener(eventType, (e) => this[methodName](e, el));
        } else if (typeof window[methodName] === 'function') {
             el.addEventListener(eventType, (e) => window[methodName](e, el));
        }
    }
}

// Export for global use
global.Framework = {
    Store,
    Router,
    Component
};
})(window);
