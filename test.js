const fs = require('fs');
const jsdom = require("jsdom");
const { JSDOM } = jsdom;

const html = fs.readFileSync('c:/Users/dheer/Downloads/dress/index.html', 'utf8');
const frameworkJs = fs.readFileSync('c:/Users/dheer/Downloads/dress/js/framework.js', 'utf8');
const dataJs = fs.readFileSync('c:/Users/dheer/Downloads/dress/js/data.js', 'utf8');
const scriptJs = fs.readFileSync('c:/Users/dheer/Downloads/dress/js/script.js', 'utf8');

const dom = new JSDOM(html, { runScripts: "dangerously" });
const window = dom.window;

// Fake local storage
window.localStorage = {
    getItem: () => null,
    setItem: () => null,
    removeItem: () => null
};

// Execute scripts in order
try {
    const s1 = window.document.createElement('script');
    s1.textContent = frameworkJs;
    window.document.body.appendChild(s1);

    const s2 = window.document.createElement('script');
    s2.textContent = dataJs;
    window.document.body.appendChild(s2);

    const s3 = window.document.createElement('script');
    s3.textContent = scriptJs;
    window.document.body.appendChild(s3);

    // trigger DOMContentLoaded
    const event = window.document.createEvent('Event');
    event.initEvent('DOMContentLoaded', true, true);
    window.document.dispatchEvent(event);

    console.log("Grid length:", window.document.getElementById('product-grid').innerHTML.length);
} catch (e) {
    console.error("Error evaluating scripts:", e);
}

// Print virtual console errors
dom.virtualConsole.on("error", (e) => {
    console.error("VConsole Error:", e);
});
dom.virtualConsole.on("jsdomError", (e) => {
    console.error("VConsole jsdomError:", e.stack, e.detail);
});
