// ---------------------------------------------------------------------------
// canvas-insert.js: puts HTML into the Canvas rich content editor of a tab.
// Shared by the popup (popup.js pasteCustomHtml) and the My Stuff side-panel
// editor (editor.js), so both insert the same way. Moved unchanged from
// popup.js in v1.4.1.
// ---------------------------------------------------------------------------
async function executeCanvasInsertFallback(tabId, html, insertMode) {
  if (!chrome.scripting || !chrome.scripting.executeScript) return { ok: false };

  const results = await chrome.scripting.executeScript({
    target: { tabId, allFrames: true },
    injectImmediately: true,
    func: (htmlToInsert, insertModeArg) => {
      const CEI_ICON_STYLE_ID = 'cei-style-guide-icon-size-utilities';
      const CEI_ICON_CSS = "\n/* CEI Style Guide Canvas icon sizing */\n.cei-callout-icon::before,\ni.cei-callout-icon::before,\na.cei-callout-icon::before {\n  font-family: \"InstructureIcons-Line\" !important;\n  display: inline-block !important;\n  vertical-align: top !important;\n  line-height: 1 !important;\n  font-size: 25px !important;\n  text-transform: none !important;\n  font-weight: normal !important;\n  font-style: normal !important;\n}\n.cei-asset-icon-50::before,\ni.cei-asset-icon-50::before,\na.cei-asset-icon-50::before {\n  font-family: \"InstructureIcons-Line\" !important;\n  display: inline-block !important;\n  width: 50px !important;\n  height: 50px !important;\n  vertical-align: middle !important;\n  line-height: 1 !important;\n  font-size: 50px !important;\n  color: inherit !important;\n  text-transform: none !important;\n  font-weight: normal !important;\n  font-style: normal !important;\n}\n";

      function injectCanvasIconStyles(doc = document) {
        if (!doc || !doc.head) return;

        try {
          const sourceDoc = window.parent && window.parent.document ? window.parent.document : document;
          const parentLinks = Array.from(sourceDoc.querySelectorAll('link[rel~="stylesheet"][href]'));
          parentLinks
            .filter((link) => /common-|instructure|canvas/i.test(link.href))
            .forEach((link) => {
              const alreadyAdded = Array.from(doc.querySelectorAll('link[data-cei-canvas-icon-css]'))
                .some((existing) => existing.getAttribute('data-cei-canvas-icon-css') === link.href);
              if (alreadyAdded) return;
              const clone = doc.createElement('link');
              clone.rel = 'stylesheet';
              clone.href = link.href;
              clone.setAttribute('data-cei-canvas-icon-css', link.href);
              doc.head.appendChild(clone);
            });
        } catch (error) {}

        if (!doc.getElementById(CEI_ICON_STYLE_ID)) {
          const style = doc.createElement('style');
          style.id = CEI_ICON_STYLE_ID;
          style.textContent = CEI_ICON_CSS;
          doc.head.appendChild(style);
        }
      }

      function fireEvents(el) {
        if (!el) return;
        ['input', 'change', 'keyup', 'blur'].forEach((name) => {
          try {
            el.dispatchEvent(new Event(name, { bubbles: true }));
          } catch (error) {}
        });
      }

      function findTargetHeading(doc) {
        try {
          const sel = doc.getSelection && doc.getSelection();
          if (!sel || !sel.rangeCount) return null;
          let node = sel.getRangeAt(0).startContainer;
          if (node && node.nodeType === 3) node = node.parentNode;
          let el = node;
          while (el && el.tagName) {
            if (/^H[1-6]$/.test(el.tagName)) return el;
            el = el.parentNode;
          }
          const block = node && node.closest ? node.closest('p,div,li,td,section,blockquote') : null;
          const candidates = [];
          if (block) {
            candidates.push(block, block.nextElementSibling, block.previousElementSibling);
          }
          for (const candidate of candidates) {
            if (!candidate || !candidate.tagName) continue;
            if (/^H[1-6]$/.test(candidate.tagName)) return candidate;
            const heading = candidate.querySelector && candidate.querySelector('h1,h2,h3,h4,h5,h6');
            if (heading) return heading;
          }
        } catch (error) {}
        return null;
      }

      function insertIconIntoHeading(doc, html) {
        const heading = findTargetHeading(doc);
        if (!heading) return false;
        const temp = doc.createElement('div');
        temp.innerHTML = String(html).trim();
        let nodes = Array.from(temp.childNodes);
        if (nodes.length === 1 && nodes[0].tagName === 'P') {
          nodes = Array.from(nodes[0].childNodes);
        }
        if (!nodes.length) return false;
        const ref = heading.firstChild;
        nodes.forEach((n) => heading.insertBefore(n, ref));
        return true;
      }

      function insertHtml(el, html) {
        if (!el) return false;
        const tag = (el.tagName || '').toUpperCase();

        if (tag === 'TEXTAREA' || tag === 'INPUT') {
          el.focus();
          const start = typeof el.selectionStart === 'number' ? el.selectionStart : el.value.length;
          const end = typeof el.selectionEnd === 'number' ? el.selectionEnd : el.value.length;
          el.value = el.value.slice(0, start) + html + el.value.slice(end);
          el.selectionStart = el.selectionEnd = start + html.length;
          fireEvents(el);
          return true;
        }

        if (el.isContentEditable || el.getAttribute('contenteditable') === 'true' || tag === 'BODY') {
          const doc = el.ownerDocument || document;
          injectCanvasIconStyles(doc);
          el.focus();
          if (insertModeArg === 'inline-heading' && insertIconIntoHeading(doc, html)) {
            fireEvents(el);
            return true;
          }
          try {
            const sel = doc.getSelection && doc.getSelection();
            if (sel && sel.rangeCount) {
              sel.deleteFromDocument();
            }
            doc.execCommand('insertHTML', false, html);
          } catch (error) {
            try {
              el.insertAdjacentHTML('beforeend', html);
            } catch (e) {
              return false;
            }
          }
          fireEvents(el);
          return true;
        }

        return false;
      }

      function insertViaEditor(editor, html) {
        injectCanvasIconStyles(editor.getDoc && editor.getDoc());
        editor.focus();
        if (insertModeArg === 'inline-heading' && insertIconIntoHeading(editor.getDoc && editor.getDoc(), html)) {
          editor.save();
          editor.fire('change');
          editor.fire('keyup');
          return true;
        }
        editor.insertContent(html);
        editor.save();
        editor.fire('change');
        editor.fire('keyup');
        return true;
      }

      function tryTinymce(html) {
        try {
          if (!window.tinymce) return false;

          const active = window.tinymce.activeEditor;
          if (active && !active.isHidden()) {
            return insertViaEditor(active, html);
          }

          const editors = Array.from(window.tinymce.editors || []);
          for (const editor of editors) {
            if (!editor || editor.isHidden()) continue;
            return insertViaEditor(editor, html);
          }
        } catch (error) {}
        return false;
      }

      function tryCurrentDocument(html) {
        injectCanvasIconStyles(document);
        if (tryTinymce(html)) return true;

        const active = document.activeElement;
        if (insertHtml(active, html)) return true;

        const selectors = [
          'body.mce-content-body',
          'body[contenteditable="true"]',
          '[contenteditable="true"]',
          'textarea[name="wiki_page[body]"]',
          'textarea[id*="wiki_page_body"]',
          'textarea[id*="discussion_topic_message"]',
          'textarea[id*="assignment_description"]',
          'textarea'
        ];

        for (const selector of selectors) {
          const el = document.querySelector(selector);
          if (insertHtml(el, html)) return true;
        }

        return false;
      }

      return tryCurrentDocument(htmlToInsert);
    },
    args: [html, insertMode || 'block']
  });

  return {
    ok: Array.isArray(results) && results.some((result) => result && result.result === true)
  };
}
