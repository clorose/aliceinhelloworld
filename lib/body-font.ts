// Body font preference for blog posts (sans | serif), stored in localStorage and mirrored on <html data-body>.
export const BODY_FONT_KEY = "alice-body-font";

// Runs before paint (next/script beforeInteractive) so serif readers don't see the font swap
export const BODY_FONT_SCRIPT = `try{if(localStorage.getItem("${BODY_FONT_KEY}")==="serif")document.documentElement.dataset.body="serif"}catch(e){}`;
