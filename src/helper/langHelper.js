

 const lang = (value) => {
  const lang = (localStorage.getItem("languageSet"))
    ? (localStorage.getItem("languageSet"))
    : "en";
  return lang;
};

export function Capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default lang;
