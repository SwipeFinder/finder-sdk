(function () {
  var clickurl = new URLSearchParams(window.location.search).get('clickurl');
  if (!clickurl) throw new Error('clickurl is not set');

  // Handle clickTag without number
  if (typeof window['clickTag'] !== 'undefined') {
    window['clickTag'] = clickurl + encodeURIComponent(window['clickTag']);
  }

  // Handle numbered clickTags
  var i = 1;
  while (true) {
    var key = 'clickTag' + i;
    if (typeof window[key] === 'undefined') {
      break;
    }
    window[key] = clickurl + encodeURIComponent(window[key])
    i++;
  }
})();