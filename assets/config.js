/* Site switch (edit this one file after deploying the Apps Script back end; see backend/README.md)
   live:false              demo, nothing is sent
   live:true               forms are sent to the back end
   test                    only the phase shown before the server answers; the real phase (test / live) comes from the server
                           and is changed with the codes begin / test on the survey page (no EC review: undergraduate thesis)
   splitTicket             unused in questionnaire v2.3–2.4 */
window.SITE_CONFIG = { live: true, test: true, endpoint: "https://script.google.com/macros/s/AKfycby2Da3tqFHejlMEDZGpYrDZQWfze1TRzW1JLRTk1kn56yshFZnPFvJSBChdptUMMaRYnQ/exec", splitTicket: false };
