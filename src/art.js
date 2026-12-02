const drawings = {
  truck: '<rect x="9" y="23" width="35" height="24" rx="4"/><path d="M44 30H55L63 39V47H44Z"/><rect x="15" y="17" width="9" height="6" rx="2"/><rect x="30" y="17" width="9" height="6" rx="2"/><circle class="icon-dark" cx="23" cy="49" r="7"/><circle class="icon-dark" cx="54" cy="49" r="7"/><path class="icon-line" d="M49 34H53L57 39H49Z"/>',
  robot: '<rect x="20" y="12" width="32" height="23" rx="7"/><rect x="22" y="39" width="28" height="19" rx="5"/><path class="icon-line" d="M36 12V6M16 43L10 51M56 43L62 51M29 58V65M43 58V65"/><circle class="icon-dark" cx="29" cy="23" r="3"/><circle class="icon-dark" cx="43" cy="23" r="3"/><path class="icon-line" d="M31 30H41"/>',
  bolt: '<rect x="14" y="13" width="44" height="48" rx="9" opacity=".18"/><path d="M37 8L21 37H33L28 65L53 29H40L46 8Z"/>',
  wrench: '<path d="M45 10L37 23L46 31L60 24C63 39 51 46 40 42L21 61A8 8 0 0 1 10 50L29 31C25 18 35 7 45 10Z"/><circle class="icon-dark" cx="17" cy="55" r="3"/>',
  wheel: '<circle cx="36" cy="36" r="26"/><circle class="icon-dark" cx="36" cy="36" r="18"/><circle cx="36" cy="36" r="7"/><path class="icon-line" d="M36 18V25M36 47V54M18 36H25M47 36H54M23 23L28 28M44 44L49 49M23 49L28 44M44 28L49 23"/>',
  terminal: '<rect x="8" y="13" width="56" height="41" rx="7"/><rect class="icon-dark" x="13" y="19" width="46" height="28" rx="3"/><path class="icon-line" d="M21 27L28 33L21 39M34 39H44M28 61H44M36 54V61"/>',
  fleet: '<rect x="5" y="23" width="24" height="21" rx="5"/><rect x="39" y="12" width="28" height="25" rx="6"/><path class="icon-line" d="M10 50H24M45 45H61M12 57V62M22 57V62M47 53V60M58 53V60"/><circle class="icon-dark" cx="12" cy="32" r="2.5"/><circle class="icon-dark" cx="22" cy="32" r="2.5"/><circle class="icon-dark" cx="47" cy="24" r="3"/><circle class="icon-dark" cx="58" cy="24" r="3"/>',
  crates: '<rect x="8" y="34" width="25" height="25" rx="4"/><rect x="39" y="34" width="25" height="25" rx="4"/><rect x="24" y="5" width="25" height="25" rx="4"/><path class="icon-line" d="M20 35V46M51 35V46M36 6V17"/>',
  rocket: '<path d="M36 6Q57 24 46 46H26Q15 24 36 6Z"/><path d="M26 34L12 47V58L28 50M46 34L60 47V58L44 50"/><circle class="icon-dark" cx="36" cy="27" r="7"/><path class="icon-line" d="M30 55L27 64M36 55V68M42 55L45 64"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 72 72" aria-hidden="true">${drawings[name]}</svg>`;
}
