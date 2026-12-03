/**
 * Validates a Vuetify form and resolves to whether it is valid.
 *
 * Vuetify 2's `validate()` returns a boolean; Vuetify 3+ returns a Promise of `{ valid, errors }`.
 * Testing the Vuetify 3+ return value directly (`if (form.validate())`) is always truthy and lets
 * invalid data through, so every caller that needs the result must go through this helper.
 */
export async function isFormValid(form) {
  const result = await form.validate()
  return typeof result === "boolean" ? result : result.valid
}

export default isFormValid
