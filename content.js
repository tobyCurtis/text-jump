(function injectMarkerStyle() {
    if (document.getElementById("qtm-marker-style")) return;

    const style = document.createElement("style");
    style.id = "qtm-marker-style";
    style.textContent = `
    .qtm-marker-flash {
      background-color: rgba(255, 255, 0, 0.6) !important;
      transition: background-color 0.8s ease;
    }
  `;
    document.head.appendChild(style);
})();

// Try to get the current selected text in the page
function getSelectedText() {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
        return selection.toString();
    }
    return "";
}

// Try to find the given text on the page and scroll to it
function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function jumpToText(text) {
    const needle = (text || "").trim();
    if (!needle) {
        console.warn("❌ No needle after trim");
        return;
    }

    const escaped = escapeRegExp(needle);
    const re = new RegExp(escaped);
    const root = document.body;
    if (!root) {
        console.error("❌ document.body is null");
        return;
    }

    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        null,
        false
    );

    let node;

    while ((node = walker.nextNode())) {

        if (!node.nodeValue) continue;

        if (re.test(node.nodeValue)) {
            const idx = node.nodeValue.indexOf(needle);

            if (idx === -1) {
                console.warn("⚠️ Regex matched but indexOf failed (unexpected)");
                continue;
            }

            const range = document.createRange();
            range.setStart(node, idx);
            range.setEnd(node, idx + needle.length);

            const el = node.parentElement;
            if (!el) {
                console.warn("⚠️ No parentElement for matched node");
            } else {
                el.scrollIntoView({ block: "center", behavior: "instant" });
                el.classList.add("qtm-marker-flash");
                setTimeout(() => {
                    el.classList.remove("qtm-marker-flash");
                }, 700);

            }

            const sel = window.getSelection();
            if (sel) {
                sel.removeAllRanges();
                sel.addRange(range);
            } else {
                console.warn("⚠️ window.getSelection() returned null");
            }

            return;
        }
    }

    alert("Marker text not found in DOM");
}


chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "__PING__") {
        sendResponse({ ok: true });
        return true;
    }

    if (message && message.type === "GET_SELECTION") {
        const text = getSelectedText();
        sendResponse({ text });
        return true; // indicate async safe
    }

    if (message && message.type === "JUMP_TO_TEXT") {
        jumpToText(message.text);
        sendResponse({ ok: true });
        return true;
    }
});
