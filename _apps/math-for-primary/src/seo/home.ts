// The first page is written into the HTML, so that it can be read before the app starts. Then the app draws the same page itself.
// `known` only hides that written page from someone who has been here before; it must go once the app takes over, or it would hide the app's own photos.
export const dropPublicDirectory = () => { document.getElementById('public-maths-resources')?.remove(); document.documentElement.classList.remove('known'); };
