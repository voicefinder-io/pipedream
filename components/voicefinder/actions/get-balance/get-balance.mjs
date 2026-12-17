import voicefinder from "../../voicefinder.app.mjs";

export default {
  key: "voicefinder-get-balance",
  name: "Get Balance",
  description: "Returns the account's remaining characters and subscription. [See the documentation](https://voicefinder.io/en/developers#ep-user)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    voicefinder,
  },
  async run({ $ }) {
    const response = await this.voicefinder.getUser({
      $,
    });
    const remaining = response?.credits?.characters_remaining;
    $.export("$summary", remaining === undefined
      ? "Successfully retrieved the account"
      : `Successfully retrieved the balance: ${remaining} characters remaining`);
    return response;
  },
};
