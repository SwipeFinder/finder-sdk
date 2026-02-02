export const runAfterPageIsLoaded = (fn: () => void): void => {
  const startLoad = () => {
    setTimeout(() => fn(), 50);
  }
  const isInIframe = window !== window.top && window.top !== null;

  if (isInIframe) {
    try {
      // Sprawdzamy czy window.top istnieje i czy możemy uzyskać do niego dostęp
      if (window.top && window.top.document) {
        const topDoc = window.top.document;

        // Sprawdź czy nadrzędny dokument jest załadowany
        if (topDoc.readyState === 'complete') {
          // Sprawdź czy bieżący dokument jest załadowany
          if (document.readyState === 'complete') {
            startLoad();
          } else {
            // Czekaj na załadowanie bieżącego dokumentu
            window.addEventListener('load', startLoad);
          }
        } else {
          // Czekaj na załadowanie obu dokumentów
          window.top.addEventListener('load', function() {
            if (document.readyState === 'complete') {
              startLoad();
            } else {
              window.addEventListener('load', startLoad);
            }
          });
        }
      } else {
        // Fallback jeśli window.top nie jest dostępny
        if (document.readyState === 'complete') {
          startLoad();
        } else {
          window.addEventListener('load', startLoad);
        }
      }
    } catch (e) {
      // Obsługa błędu dostępu do window.top (np. z powodu cross-origin)
      console.error('Cannot access window.top:', e);
      // Sprawdź tylko stan bieżącego dokumentu
      if (document.readyState === 'complete') {
        startLoad();
      } else {
        window.addEventListener('load', startLoad);
      }
    }
  } else {
    // Strona nie jest w iframe, sprawdź tylko stan bieżącego dokumentu
    if (document.readyState === 'complete') {
      startLoad();
    } else {
      window.addEventListener('load', startLoad);
    }
  }
}
