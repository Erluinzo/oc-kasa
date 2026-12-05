//limits of form fields, used by the forms (browser checks) and by their actions (the same
//checks again on the server)

//longest email address a mail can be sent to (the API refuses longer ones too)
export const MAX_EMAIL = 254;
//longest message, like the API
export const MAX_MESSAGE = 2000;
//first name and last name of the sign-up, each one
export const MAX_NAME = 50;
//shortest password of the sign-up
export const MIN_PASSWORD = 8;
