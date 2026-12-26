/* Site settings. This file is public: never put passwords or secret keys here. */
window.SITE = {
  // The address that receives the form, e.g. 'https://formspree.io/f/abcdwxyz'
  // or your own serverless endpoint. While empty, the form tells visitors
  // honestly that it cannot send yet. See README, "Turning on email".
  enquiryEndpoint: '',

  // Optional. If set, visitors are offered this address when sending fails.
  contactEmail: '',

  // First language is the one written in the HTML. Each other language needs
  // a file in js/i18n/ with the same code.
  languages: ['en', 'it']
};
