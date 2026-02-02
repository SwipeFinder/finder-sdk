(function () {
    window.hasPurpose10Consent = false;
    // var CMP_TIMEOUT_MS = 1500;
    window.cmpTimer = window.cmpTimer || null;

    function getTCFAPI() {
        if (typeof window.__tcfapi === 'function') return window.__tcfapi;

        // Jedno źródło prawdy: mapa aktywnych wywołań
        const pending = new Map(); // callId -> { cb, persistent }

        // Jeden globalny nasłuch na odpowiedzi z parenta
        window.addEventListener('message', function onMsg(e) {
            const ret = e.data && e.data.__tcfapiReturn;
            if (!ret) return;
            const entry = pending.get(ret.callId);
            if (!entry) return;
            try { entry.cb(ret.returnValue, ret.success); } catch (_) { }
            // Dla addEventListener zostawiamy nasłuch (persistent)
            if (!entry.persistent) pending.delete(ret.callId);
        });

        return function tcfProxy(cmd: string, ver: string, cb: (returnValue: any, success: boolean) => void, param: any) {
            const callId = Math.random().toString(36).slice(2);
            // addEventListener jest "persistent"
            const persistent = (cmd === 'addEventListener');
            pending.set(callId, { cb, persistent });
            try {
                parent.postMessage({ __tcfapiCall: { command: cmd, version: ver, callId, parameter: param } }, '*');
            } catch (e) {
                // Jeśli nie możemy wysłać – od razu fail
                const entry = pending.get(callId);
                if (entry) {
                    pending.delete(callId);
                    setTimeout(() => cb(null, false), 0);
                }
            }
        };
    }

    var tcfapi = getTCFAPI();

    function updatePurpose10From(tcData: any) {
        if (tcData && tcData.gdprApplies !== false) {
            window.hasPurpose10Consent = !!(tcData.purpose && tcData.purpose.consents && tcData.purpose.consents[10]);
        } else {
            // GDPR nie dotyczy lub brak TCData -> wg polityki zostawiamy false (bez zbierania)
            window.hasPurpose10Consent = false;
        }
    }

    tcfapi('addEventListener', 2, function (tcData: any, success: boolean) {
        if (!success || !tcData) return;
        clearTimeout(window.cmpTimer);
        var es = tcData.eventStatus;
        if (es === 'tcloaded' || es === 'useractioncomplete') {
            updatePurpose10From(tcData);
        }
    }, null);

    tcfapi('getTCData', 2, function (tcData: any, success: boolean) {
        if (success && tcData) {
            clearTimeout(window.cmpTimer);
            updatePurpose10From(tcData);
        }
    }, null);
})();