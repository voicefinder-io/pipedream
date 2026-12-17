import voicefinder from "../../voicefinder.app.mjs";

export default {
  key: "voicefinder-list-voices",
  name: "List Voices",
  description: "Lists the available Voicefinder voices, optionally filtered by language, gender or name. [See the documentation](https://voicefinder.io/en/developers#ep-voices)",
  version: "0.0.1",
  annotations: {
    destructiveHint: false,
    openWorldHint: true,
    readOnlyHint: true,
  },
  type: "action",
  props: {
    voicefinder,
    search: {
      type: "string",
      label: "Search",
      description: "Filter voices by name or description.",
      optional: true,
    },
    language: {
      type: "string",
      label: "Language",
      description: "Filter by language code, such as `es` or `en`.",
      optional: true,
    },
    gender: {
      type: "string",
      label: "Gender",
      description: "Filter by gender.",
      options: [
        "female",
        "male",
        "neutral",
      ],
      optional: true,
    },
    maxResults: {
      type: "integer",
      label: "Max Results",
      description: "Maximum number of voices to return.",
      default: 100,
      min: 1,
      optional: true,
    },
  },
  async run({ $ }) {
    const maxResults = this.maxResults || 100;
    const voices = [];
    let nextPageToken;
    do {
      const response = await this.voicefinder.listVoices({
        $,
        params: {
          page_size: Math.min(100, maxResults - voices.length),
          next_page_token: nextPageToken,
          search: this.search,
          language: this.language,
          gender: this.gender,
        },
      });
      voices.push(...(response.voices || []));
      nextPageToken = response.has_more
        ? response.next_page_token
        : undefined;
    } while (nextPageToken && voices.length < maxResults);

    $.export("$summary", `Successfully retrieved ${voices.length} voice${voices.length === 1
      ? ""
      : "s"}`);
    return voices;
  },
};
