/* One money formatter, shared by the app and by the build gate.
   Rules: the market decides the symbol and the number of decimals; nothing is rounded to cash denominations,
   because a displayed total must always equal the stored total to the unit. */
(function (root) {
  function decimalsFor(market) {
    const d = market && market.decimals;
    return d == null ? 2 : Math.max(0, Math.min(3, Number(d) || 0));
  }
  function fmt(value, market, lang) {
    const v = Number(value || 0);
    const dec = decimalsFor(market);
    /* a whole pound prints as 1,800 and a typed 12.75 prints as 12.75: the screen never rounds a
       stored value away, because the receipt has to carry the number the books hold */
    const num = v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: dec });
    const sym = /^ar/.test(lang || '') ? (market && market.symbol_ar) : ((market && (market.symbol_fr || market.currency)) || 'EGP');
    const before = market && market.side === 'before';
    return before ? sym + ' ' + num : num + ' ' + sym;
  }
  function change(paid, total, market, lang) {
    return fmt(Number(paid || 0) - Number(total || 0), market, lang);
  }
  const api = { fmt: fmt, change: change, decimalsFor: decimalsFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SEERA_MONEY = api;
})(typeof window !== 'undefined' ? window : this);
